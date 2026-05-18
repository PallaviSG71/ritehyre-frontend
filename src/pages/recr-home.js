import Recruiternavbar from "../components/recruiternavbar";
import { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import ToastNotification from "../components/ToastNotification";
import Alert from "react-bootstrap/Alert";
import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Footer from "../components/footer";
import { Button } from 'react-bootstrap';
import { FaKey, FaUsers, FaVenusMars } from 'react-icons/fa';
import { FiMail, FiPhone, FiMapPin, FiBriefcase } from "react-icons/fi";
import TrackUserHistory from "../components/trackuserhistory";
import "../Recruiter.css";

function RecruiterHome() {
  const location = useLocation();
  const navigate = useNavigate();

  const token = sessionStorage.getItem("authtoken");
  const id = sessionStorage.getItem("id");
  const API_BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

  const [recruiter, setRecruiter] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [userType, setUserType] = useState("");
  const [ifRecruiterProfileResponse, setIfRecruiterProfileResponse] = useState(false);
  const [ifGetCompanyDetailsResponse, setIfGetCompanyDetailsResponse] = useState(false);
  const [message, setMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [memberRequests, setMemberRequests] = useState([]);

  // Redirect if token or id is missing
  useEffect(() => {
    if (!token || !id) {
      sessionStorage.clear();
      navigate("/recruiterlogin");
    } else {
      setUserType(sessionStorage.getItem("recruiterusertype") || "");
    }
  }, [token, id, navigate]);

  // --- Fetch Recruiter Profile ---
  const fetchRecruiterProfile = useCallback(async () => {
    if (!id) return;

    try {
      const res = await fetch(`${API_BASE_URL}/ritehyre/recruiter/profile/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ recruiterid: id }),
      });

      const data = await res.json();

      if (!res.ok || data.errmsg) {
        setAlertMessage(data.errmsg || "Failed to load profile");
        return;
      }

      setRecruiter(data);
    } catch (err) {
      console.error(err);
      setAlertMessage("Server error while loading profile");
    }
  }, [token, id, API_BASE_URL]);

  // --- Fetch Jobs ---
  const fetchJobs = useCallback(async () => {
    if (!id) return;

    try {
      const res = await fetch(`${API_BASE_URL}/ritehyre/recruiter/jobs/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ recruiterid: id }),
      });

      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setJobs([]);
    }
  }, [token, id, API_BASE_URL]);

  // --- Fetch Applications ---
  const fetchApplications = useCallback(async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/ritehyre/recruiter/applications/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ recruiterid: id }),
      });

      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setApplications([]);
    }
  }, [token, id, API_BASE_URL]);

  // --- Fetch Token Requests (Admin Only) ---
  const fetchPendingRequests = useCallback(async () => {
    if (!id || sessionStorage.getItem('recruiterusertype') === 'member') return;

    try {
      const res = await fetch(`${API_BASE_URL}/ritehyre/gettokenrequests/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ id: id, type: 'recruiter' }),
      });

      const data = await res.json();
      if (res.ok && data.requests) {
        setMemberRequests(data.requests);
      }
    } catch (err) {
      console.error("Token request fetch error:", err);
    }
  }, [token, id, API_BASE_URL]);

  // --- Submit Token Request (Member Only) ---
  const handleRequestToken = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/ritehyre/requesttoken/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ id: id, type: 'recruiter' }),
      });

      const data = await res.json();
      if (res.ok) {
        setVariant("success");
        setMessage("Request sent! Your admin will be notified.");
      } else {
        setVariant("danger");
        setMessage(data.errmsg || "Failed to send request.");
      }
      setIfRecruiterProfileResponse(true);
    } catch (err) {
      setVariant("danger");
      setMessage("Server error. Please try again later.");
      setIfRecruiterProfileResponse(true);
    }
  };

  // --- Run all fetches on mount ---
  useEffect(() => {
    if (token && id) {
      window.scrollTo(0, 0);
      fetchRecruiterProfile();
      fetchJobs();
      fetchApplications();
      fetchPendingRequests();
    }
  }, [fetchRecruiterProfile, fetchJobs, fetchApplications, fetchPendingRequests, token, id]);

  const hired = applications.filter((a) => a.status === "Hired").length;
  const shortlisted = applications.filter((a) => a.status === "Shortlisted").length;
  const rejected = applications.filter((a) => a.status === "Rejected").length;

  return (
    <>
      {sessionStorage.getItem('recruiterusertype') === 'member' ? (
        <RecruiterMemberNavbar />
      ) : (
        <Recruiternavbar />
      )}
      <div className="page-excluding-header-and-footer animate-fade-in" style={{ background: "#f8fafc", minHeight: "100vh" }}>
        <ToastNotification
          show={ifRecruiterProfileResponse || ifGetCompanyDetailsResponse}
          onClose={() => {
            setIfRecruiterProfileResponse(false);
            setIfGetCompanyDetailsResponse(false);
            setMessage("");
            setVariant("");
          }}
          message={message}
          variant={variant}
        />

        {/* Full-width Banner Section */}
        <div className="dashboard-banner-premium shadow-sm mb-5" style={{ background: 'linear-gradient(135deg, #19183B 0%, #3a3875 100%)', color: 'white', padding: '60px 40px', borderRadius: '0 0 40px 40px' }}>
          <div className="container-fluid">
            <h1 className="fw-bold mb-2">Welcome Back, {recruiter?.name || "Recruiter"}!</h1>
            <p className="opacity-75 mb-0" style={{ fontSize: '1.1rem' }}>Manage your recruitment pipeline and team members from one centralized dashboard.</p>
          </div>
        </div>

        <div className="container-fluid content-wrapper">
          {alertMessage && (
            <Alert variant="danger" className="mx-4 mb-4 shadow-sm border-0">
              {alertMessage}
            </Alert>
          )}

          <Row className="g-4 px-4 pb-5">
            {/* Left Column: Profile Card */}
            <Col md={4} lg={4}>
              <Card className="candidate-homepage-card profile-sidebar-card shadow-sm h-100" style={{ borderRadius: '24px', border: 'none' }}>
                <Card.Body className="p-4">
                  <div className="sidebar-header text-center mb-4">
                    <div className="profile-icon-circle mx-auto d-flex align-items-center justify-content-center text-white shadow-sm" style={{ width: "110px", height: "110px", borderRadius: "50%", background: "#19183B", fontSize: "3rem", fontWeight: "bold", border: "4px solid #f1f5f9" }}>
                      {recruiter?.name?.charAt(0) || "R"}
                    </div>
                  </div>

                  {recruiter ? (
                    <>
                      <h4 className="candidate-homepage-card-title text-center mb-4 fw-bold" style={{ color: '#19183B' }}>{recruiter.name}</h4>
                      <div className="profile-details-list-vertical d-flex flex-column gap-3 mt-4">
                        <div className="detail-item-simple d-flex align-items-center">
                          <FiMail className="detail-icon-simple" />
                          <span className="detail-text-simple" style={{ wordBreak: 'break-all' }}>{recruiter.email || "N/A"}</span>
                        </div>

                        <div className="detail-item-simple d-flex align-items-center">
                          <FiPhone className="detail-icon-simple" />
                          <span className="detail-text-simple">{recruiter.phone_no || recruiter.phonenumber || "N/A"}</span>
                        </div>

                        <div className="detail-item-simple d-flex align-items-center">
                          <FiBriefcase className="detail-icon-simple" />
                          <span className="detail-text-simple">{recruiter.company_name || "N/A"}</span>
                        </div>

                        <div className="detail-item-simple d-flex align-items-center">
                          <FiMapPin className="detail-icon-simple" />
                          <span className="detail-text-simple">{recruiter.city || "N/A"}</span>
                        </div>

                        {recruiter.gender && (
                          <div className="detail-item-simple d-flex align-items-center">
                            <FaVenusMars className="detail-icon-simple" />
                            <span className="detail-text-simple">{recruiter.gender}</span>
                          </div>
                        )}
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

            {/* Right Column: Main Dashboard Content */}
            <Col md={8} lg={8}>
              <div className="dashboard-main-content">
                {/* Admin-only Section */}
                {sessionStorage.getItem('recruiterusertype') !== 'member' ? (
                  <>
                    <div className="dashboard-section mb-5">
                      <h4 className="section-heading-premium mb-4 fw-bold" style={{ color: '#19183B', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
                        Recruitment Console
                      </h4>
                      <div className="d-flex flex-column gap-4">
                        <Card className="premium-action-card border-0 shadow-sm" onClick={() => navigate('/addamember')}>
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
                              <h5 className="fw-bold mb-1" style={{ color: '#0f172a', fontSize: '1.25rem' }}>View Team Members</h5>
                              <p className="text-muted mb-0" style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>Manage your recruited partners, track their status, and control organizational access.</p>
                            </div>
                          </Card.Body>
                        </Card>
                      </div>
                    </div>

                    {/* Pending Member Requests Section */}
                    <div className="dashboard-section mb-5 animate-fade-in">
                      <h4 className="section-heading-premium mb-4 fw-bold" style={{ color: '#19183B', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
                        Pending Member Requests
                      </h4>
                      {memberRequests.length > 0 ? (
                        <div className="d-flex flex-column gap-3">
                          {memberRequests.map((req) => (
                            <Card key={req._id} className="border-0 shadow-sm" style={{ borderRadius: '16px', background: '#fff' }}>
                              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                                <div className="d-flex align-items-center">
                                  <div className="me-3 d-flex align-items-center justify-content-center text-white" style={{ width: '45px', height: '45px', borderRadius: '50%', background: '#3a3875', fontWeight: 'bold' }}>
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
                        <Card className="border-0 shadow-sm text-center p-4" style={{ borderRadius: '16px', background: 'rgba(25, 24, 59, 0.02)', border: '1px dashed rgba(25, 24, 59, 0.1)' }}>
                          <p className="text-muted mb-0">No pending token requests from members.</p>
                        </Card>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="dashboard-section mb-5">
                    <h4 className="section-heading-premium mb-4 fw-bold" style={{ color: '#19183B', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
                      Member Workspace
                    </h4>
                    <Row className="justify-content-center">
                      <Col md={10} lg={8}>
                        <Card className="action-card-premium border-0 shadow-sm" style={{ borderRadius: '24px', background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}>
                          <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center p-5">
                            <div className="mb-4" style={{ fontSize: '4rem' }}>📩</div>
                            <h4 className="fw-bold mb-3" style={{ color: '#19183B' }}>Request Access Token</h4>
                            <p className="text-muted mb-4 px-3">Need to process a new candidate? You can request an authorization token from your recruiter admin.</p>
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

        {id && (
          <TrackUserHistory
            type="recruiter"
            id={id}
            pathname={location.pathname}
            event="PAGE_VIEW"
          />
        )}
      </div>
    </>
  );
}

export default RecruiterHome;
