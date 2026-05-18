import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import { useState, useEffect, useCallback } from "react";
import Footer from "../components/footer";
import Alert from "react-bootstrap/Alert";
import ToastNotification from "../components/ToastNotification";
import TrackUserHistory from "../components/trackuserhistory";
import { useLocation, useNavigate } from "react-router-dom";
import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { Button } from 'react-bootstrap';
import { FaKey, FaUsers } from 'react-icons/fa';
import { FiMail, FiPhone, FiMapPin, FiBriefcase } from "react-icons/fi";
import "../Company.css";

function CompanyHome() {
  const location = useLocation();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("danger");
  const [ifCompanyProfileResponse, setIfCompanyProfileResponse] = useState(false);
  const [ifGetCompanyDetailsResponse, setIfGetCompanyDetailsResponse] = useState(false);
  const [tokenRequests, setTokenRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const token = sessionStorage.getItem("authtoken");
  const companyId = sessionStorage.getItem("id");
  const userRole = sessionStorage.getItem('companyusertype');

  /* ================= TOKEN REQUESTS (ADMIN ONLY) ================= */
  const fetchTokenRequests = useCallback(async () => {
    if (!token || !companyId || userRole === 'member') return;
    setLoadingRequests(true);
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/ritehyre/gettokenrequests/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ id: companyId, type: 'company' }),
        }
      );
      const data = await res.json();
      if (res.ok && data.requests) {
        setTokenRequests(data.requests);
      }
    } catch (error) {
      console.error("Fetch requests error:", error);
    }
    setLoadingRequests(false);
  }, [token, companyId, userRole]);

  /* ================= SEND REQUEST (MEMBER ONLY) ================= */
  const handleRequestToken = async () => {
    if (!token || !companyId) return;
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/ritehyre/requesttoken/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ id: companyId, type: 'company' }),
        }
      );
      const data = await res.json();
      if (res.ok && data.successmsg) {
        setAlertMessage(data.successmsg);
        setVariant("success");
        setIfCompanyProfileResponse(true);
      } else {
        setAlertMessage(data.errmsg || "Failed to submit request.");
        setVariant("danger");
        setIfCompanyProfileResponse(true);
      }
    } catch (error) {
       console.error(error);
       setAlertMessage("Server error while submitting request.");
       setVariant("danger");
       setIfCompanyProfileResponse(true);
    }
  };

  /* ================= COMPANY PROFILE ================= */
  const fetchCompanyProfile = useCallback(async () => {
    if (!token || !companyId) return;

    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/ritehyre/companyprofile/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ companyid: companyId }),
        }
      );

      const data = await res.json();

      if (!res.ok || data.errmsg) {
        setAlertMessage(data.errmsg || "Failed to load company profile");
        setVariant("danger");
        return;
      }

      setCompany(data.company_details || data.admin_company_details || data);
      
      // If admin, fetch their members' requests
      if (userRole !== 'member') {
        fetchTokenRequests();
      }

    } catch (error) {
      console.error(error);
      setAlertMessage("Server error while loading company profile");
      setVariant("danger");
    }
  }, [token, companyId, userRole, fetchTokenRequests]);

  /* ================= JOBS POSTED ================= */
  const fetchJobs = useCallback(async () => {
    if (!token || !companyId) return;

    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/ritehyre/company/jobs/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ companyid: companyId }),
        }
      );

      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setJobs([]);
    }
  }, [token, companyId]);

  /* ================= APPLICATION STATUS ================= */
  const fetchApplications = useCallback(async () => {
    if (!token || !companyId) return;

    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'https://localhost:8000'}/ritehyre/company/applications/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ companyid: companyId }),
        }
      );

      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setApplications([]);
    }
  }, [token, companyId]);

  /* ================= INITIAL LOAD ================= */
  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCompanyProfile();
    fetchJobs();
    fetchApplications();
  }, [fetchCompanyProfile, fetchJobs, fetchApplications]);

  /* ================= SAFE COUNTS ================= */
  const hired = applications.filter(a => a.status === "Hired").length;
  const shortlisted = applications.filter(a => a.status === "Shortlisted").length;
  const rejected = applications.filter(a => a.status === "Rejected").length;

  return (
    <>
      {sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}

      {/* <Pagination count={10} color="secondary" /> */}
      <ToastNotification
        show={ifCompanyProfileResponse || ifGetCompanyDetailsResponse}
        onClose={() => {
          setIfCompanyProfileResponse(false);
          setIfGetCompanyDetailsResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="candidate-homepage-div">
        {/* Full-width Welcome Banner */}
        <div className="welcome-banner-premium" style={{ marginBottom: '40px' }}>
          <h2 className="welcome-text-premium text-center m-0 py-4 text-white" style={{ background: 'linear-gradient(135deg, #19183B 0%, #2d2b63 100%)', borderRadius: '0 0 24px 24px' }}>
            Welcome, {company?.companyname || "Company"}
          </h2>
        </div>

        <Row className="g-4 px-4 pb-5">
          {/* Left Column: Company Profile */}
          <Col md={4} lg={4}>
            <Card className="candidate-homepage-card profile-sidebar-card shadow-sm h-100">
              <Card.Body className="p-4">
                <div className="sidebar-header text-center mb-4">
                  <div className="profile-icon-circle mx-auto d-flex align-items-center justify-content-center text-white" style={{ width: "110px", height: "110px", borderRadius: "50%", background: "#19183B", fontSize: "3rem", fontWeight: "bold", border: "4px solid #f1f5f9" }}>
                    {company?.companyname?.charAt(0) || "C"}
                  </div>
                </div>

                {company ? (
                  <>
                    <h4 className="candidate-homepage-card-title text-center mb-4 fw-bold" style={{ color: '#19183B' }}>{company.companyname}</h4>
                    <div className="profile-details-list-vertical d-flex flex-column gap-3 mt-4">
                      {/* Email */}
                      <div className="detail-item-simple d-flex align-items-center">
                        <FiMail className="detail-icon-simple" />
                        <span className="detail-text-simple" style={{ wordBreak: 'break-all' }} title={company.contactemail || company.email}>
                          {company.contactemail || company.email || "N/A"}
                        </span>
                      </div>

                      {/* Phone */}
                      <div className="detail-item-simple d-flex align-items-center">
                        <FiPhone className="detail-icon-simple" />
                        <span className="detail-text-simple">{company.phonenumber || "N/A"}</span>
                      </div>

                      {/* Industry */}
                      <div className="detail-item-simple d-flex align-items-center">
                        <FiBriefcase className="detail-icon-simple" />
                        <span className="detail-text-simple">{company.industrysector || "N/A"}</span>
                      </div>

                      {/* Location */}
                      <div className="detail-item-simple d-flex align-items-center">
                        <FiMapPin className="detail-icon-simple" />
                        <span className="detail-text-simple">{company.city || "N/A"}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="modern-loader-wrapper">
                    <div className="triangle-dots-loader">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <p className="loader-text-premium">Loading Profile...</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* Right Column: Main Content */}
          <Col md={8} lg={8}>
            <div className="dashboard-main-content">

              {/* Render Admin Actions ONLY if the user is an admin */}
              {sessionStorage.getItem('companyusertype') !== 'member' ? (
                <div className="dashboard-main-content">
                  {/* Administration Section */}
                  <div className="dashboard-section mb-5">
                    <h4 className="section-heading-premium mb-4 fw-bold" style={{ color: '#19183B', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
                      Administration Console
                    </h4>
                    <div className="d-flex flex-column gap-4">
                      <Card className="premium-action-card border-0 shadow-sm" onClick={() => navigate('/addmember')}>
                        <Card.Body className="d-flex align-items-center p-4">
                          <div className="icon-circle-bg icon-blue me-4">
                            <FaKey />
                          </div>
                          <div>
                            <h5 className="fw-bold mb-1" style={{ color: '#0f172a', fontSize: '1.25rem' }}>Give Token to Member</h5>
                            <p className="text-muted mb-0" style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>Generate access tokens to invite and onboard new recruiters to your management team.</p>
                          </div>
                        </Card.Body>
                      </Card>

                      <Card className="premium-action-card border-0 shadow-sm" onClick={() => navigate('/viewcompanymembers')}>
                        <Card.Body className="d-flex align-items-center p-4">
                          <div className="icon-circle-bg icon-green me-4">
                            <FaUsers />
                          </div>
                          <div>
                            <h5 className="fw-bold mb-1" style={{ color: '#0f172a', fontSize: '1.25rem' }}>View Company Members</h5>
                            <p className="text-muted mb-0" style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>Manage your recruited partners, track their status, and control organizational access.</p>
                          </div>
                        </Card.Body>
                      </Card>
                    </div>
                  </div>

                  {/* Token Requests Section (ADMIN) */}
                  <div className="dashboard-section mb-5">
                    <h4 className="section-heading-premium mb-4 fw-bold" style={{ color: '#19183B', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
                      Pending Member Requests
                    </h4>
                    {loadingRequests ? (
                      <p className="text-muted">Loading requests...</p>
                    ) : tokenRequests.length > 0 ? (
                      <div className="d-flex flex-column gap-3">
                        {tokenRequests.map((req) => (
                          <Card key={req._id} className="border-0 shadow-sm" style={{ borderRadius: '16px', background: '#fff' }}>
                            <Card.Body className="d-flex align-items-center justify-content-between p-3">
                              <div className="d-flex align-items-center">
                                <div className="me-3 d-flex align-items-center justify-content-center text-white" style={{ width: '45px', height: '45px', borderRadius: '50%', background: '#1a237e', fontWeight: 'bold' }}>
                                  {req.member_name?.charAt(0) || 'M'}
                                </div>
                                <div>
                                  <h6 className="mb-0 fw-bold">{req.member_name}</h6>
                                  <small className="text-muted">{req.member_email}</small>
                                </div>
                              </div>
                              <div className="text-end">
                                <div className="badge bg-warning text-dark mb-1">Token Requested</div>
                                <div className="small text-muted">{req.requested_at}</div>
                              </div>
                            </Card.Body>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Card className="border-0 shadow-sm text-center p-4" style={{ borderRadius: '16px', background: 'rgba(26, 35, 126, 0.02)', border: '1px dashed rgba(26, 35, 126, 0.1)' }}>
                        <p className="text-muted mb-0">No pending token requests from members.</p>
                      </Card>
                    )}
                  </div>
                </div>
              ) : (
                <div className="dashboard-section mb-5">
                  <h4 className="section-heading-premium mb-4 fw-bold" style={{ color: '#19183B', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
                    Member Workspace
                  </h4>
                  <Row className="justify-content-center">
                    <Col md={8} lg={6}>
                      <Card className="action-card-premium border-0 shadow-sm h-100" style={{ borderRadius: '24px', background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}>
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center p-5">
                          <div className="mb-4" style={{ fontSize: '4rem' }}>📩</div>
                          <h4 className="fw-bold mb-3" style={{ color: '#19183B' }}>Request Access Token</h4>
                          <p className="text-muted mb-4 px-3">Need to invite a new candidate or recruiter? You can request an official access token from your administrator right here.</p>
                          <Button
                            className="w-100 py-3 fw-bold shadow-sm"
                            style={{ background: '#19183B', border: 'none', borderRadius: '12px', fontSize: '1.1rem' }}
                            onClick={handleRequestToken}
                          >
                            Send Request to Admin
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </div>
              )}

            </div>
          </Col>
        </Row>
      </div>


      <Footer />

      <TrackUserHistory
        type="company"
        id={company?.id}
        pathname={location.pathname}
        event="PAGE_VIEW"
      />

    </>
  );
}

export default CompanyHome;
