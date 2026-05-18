import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import ToastNotification from "../components/ToastNotification";
import Companynavbar from "../components/companynavbar";
import { Card, Button, Container, ListGroup, Spinner } from "react-bootstrap";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
  Tooltip,
} from "@mui/material";
import Footer from "../components/footer";
import { LuSparkles } from 'react-icons/lu';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faPhone,
  faCalendarAlt,
  faVenusMars,
  faBriefcase,
  faCheckCircle,
  faTimesCircle,
  faAddressCard,
  faUserTie
} from "@fortawesome/free-solid-svg-icons";
import "../Recruiter.css";
import "../Candidate.css";
import "./ViewOffers.css";
import "./viewjobpostings.css";


function ViewApplicantsData() {
  const location = useLocation();
  const navigate = useNavigate();
  const jobdetails = location.state?.jobdetails || JSON.parse(sessionStorage.getItem("jobdetails") || "{}");

  const [applicantData, setApplicantData] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const [fitReports, setFitReports] = useState({});
  const [loadingFitId, setLoadingFitId] = useState(null);
  const [loadingOfferId, setLoadingOfferId] = useState(null);
  const [sentOffers, setSentOffers] = useState(new Set());

  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [ifCandidateFitReportResponse, setIfCandidateFitReportResponse] =
    useState(false);
  const [ifJobOfferResponse, setIfJobOfferResponse] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Redirect if no job details
  useEffect(() => {
    if (!jobdetails) navigate("/jobs");
  }, [jobdetails, navigate]);

  /* ---------------- FETCH APPLICANTS ---------------- */
  useEffect(() => {
    if (!jobdetails?.job_id) return;

    const fetchApplicants = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/ritehyre/getapplicantdetails/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${sessionStorage.getItem("authtoken")}`,
          },
          body: JSON.stringify({ jobid: jobdetails.job_id }),
        });

        const data = await response.json();

        if (data.alertmsg) {
          setAlertMessage(data.alertmsg);
          setVariant("warning");
          setShowAlert(true);
          setApplicantData([]);
        } else {
          setApplicantData(data.applicants || []);
        }
      } catch (err) {
        console.error(err);
        setAlertMessage("Failed to load applicants");
        setVariant("danger");
        setShowAlert(true);
      }
    };

    fetchApplicants();
  }, [jobdetails]);

  /* ---------------- FIT REPORT FETCH ---------------- */
  const getFitReport = async (applicant) => {
    if (!applicant?.phone || !jobdetails) {
      setAlertMessage("Candidate phone number missing");
      setVariant("warning");
      setShowAlert(true);
      return;
    }

    setLoadingFitId(applicant.candidate_id);
    setShowAlert(false);

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/checkcompatibility/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${sessionStorage.getItem("authtoken")}`,
        },
        body: JSON.stringify({
          id: applicant.phone,
          job_details: jobdetails,
          event: "recruiter_view",
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.errmsg || "Failed to fetch fit report");

      // Save report and candidate ID
      setFitReports((prev) => ({ ...prev, [applicant.candidate_id]: data }));

      sessionStorage.setItem("selectedCandidateId", applicant.phone); // IMPORTANT
      sessionStorage.setItem("selectedJobDetails", JSON.stringify(jobdetails));
      sessionStorage.setItem("role", "recruiter");

      // Navigate after sessionStorage is set
      setTimeout(() => {
        navigate("/candidatecompatibility");
      }, 100);
    } catch (error) {
      console.error("Fit report error:", error);
      setAlertMessage(error.message || "Failed to generate fit report");
      setVariant("danger");
      setShowAlert(true);
    } finally {
      setLoadingFitId(null);
    }
  };

  /* ---------------- SEND JOB OFFER ---------------- */
  /* ---------------- SEND JOB OFFER ---------------- */
  const handleSendOfferClick = (candidate) => {
    setSelectedCandidate(candidate);
    setOpenConfirm(true);
  };

  const confirmSendOffer = async () => {
    if (!selectedCandidate) return;
    setOpenConfirm(false);

    const candidate = selectedCandidate;
    const candidate_id = candidate.candidate_id || candidate._id;

    if (!candidate_id) {
      setAlertMessage("Candidate ID missing!");
      setVariant("warning");
      setShowAlert(true);
      return;
    }

    setLoadingOfferId(candidate_id);
    setShowAlert(false);

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/sendjoboffer/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${sessionStorage.getItem("authtoken")}`,
        },
        body: JSON.stringify({
          jobdata: jobdetails,
          candidatedata: {
            name: candidate.name,
            phone: candidate.phone,
            candidate_id: candidate_id,
            application_id: candidate.application_id,
          },
          recruiter_id: sessionStorage.getItem("id"),
          recruiter_type: sessionStorage.getItem("type"),
        }),
      });

      const data = await response.json();
      if (data.errmsg) {
        setAlertMessage(data.errmsg);
        setVariant("error");
      } else {
        setAlertMessage(data.successmsg || "Offer sent successfully");
        setVariant("success");
        setSentOffers((prev) => new Set(prev).add(candidate_id));
      }
    } catch (err) {
      setAlertMessage("Failed to send job offer");
      setVariant("error");
      console.error(err);
    } finally {
      setShowAlert(true);
      setLoadingOfferId(null);
    }
  };

  const sendOffer = async (candidate) => {
    // Legacy function, replaced by handleSendOfferClick + confirmSendOffer
  };


  /* ---------------- RENDER HELPERS ---------------- */
  const prettyName = (key) => key.replace(/_/g, " ").replace(/score/i, "").toUpperCase();

  /* ─── Recruiter view: hide candidate self-improvement tips ─── */
  const isRecruiterHiddenKey = (key) => {
    return key.startsWith("tips_to_improve") || key.startsWith("fit_score_reasons_for_not_100");
  };

  const renderValue = (value) => {
    if (!value) return null;
    if (typeof value === "string" || typeof value === "number") return <p className="mb-1">{value}</p>;
    if (Array.isArray(value))
      return (
        <ListGroup variant="flush">
          {value.map((v, i) => (
            <ListGroup.Item key={i}>{renderValue(v)}</ListGroup.Item>
          ))}
        </ListGroup>
      );
    if (typeof value === "object")
      return Object.entries(value)
        .filter(([k]) => !isRecruiterHiddenKey(k))
        .map(([k, v]) => (
          <div key={k} className="mb-2 ms-3">
            <strong>{k.replace(/_/g, " ")}:</strong> {renderValue(v)}
          </div>
        ));
    return null;
  };

  return (
    <>
      {sessionStorage.getItem('type') === "company" ? (
        sessionStorage.getItem('companyusertype') === 'member' ? (
          <CompanyMemberNavbar />
        ) : (
          <Companynavbar />
        )
      ) : sessionStorage.getItem('recruiterusertype') === 'member' ? (
        <RecruiterMemberNavbar />
      ) : (
        <Recruiternavbar />
      )}
      <ToastNotification
        show={ifCandidateFitReportResponse || ifJobOfferResponse}
        onClose={() => {
          setIfCandidateFitReportResponse(false);
          setIfJobOfferResponse(false);
        }}
        message={alertMessage}
        variant={variant}
      />

      {showAlert && (
        <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, width: '90%', maxWidth: '600px' }}>
          <Alert severity={variant === 'danger' ? 'error' : (variant === 'warning' ? 'warning' : 'success')} onClose={() => setShowAlert(false)} variant="filled">
            {alertMessage}
          </Alert>
        </div>
      )}

      <div className="view-jobs-container">
        <div className="view-jobs-header-section text-center mb-5">
          <FontAwesomeIcon icon={faUserTie} size="3x" style={{ color: '#19183B', marginBottom: '20px' }} />
          <h1 className="view-jobs-title">Applicants for {jobdetails?.jobdesignation || jobdetails?.job_title || "Position"}</h1>
          <p className="view-jobs-subtitle">Review candidate profiles, analyze AI-driven fit reports, and send formal career offers.</p>
        </div>
      </div>


      <div className="view-jobs-container">
        <div className="applicants-grid-premium">

          {applicantData.length > 0 ? (
            applicantData.map((app) => {
              const report = fitReports[app.candidate_id];

              return (
                <div key={app.application_id} className="job-posting-premium-card">
                  <div className="posting-card-top-header">
                    <div>
                      <h4 className="job-post-main-title">{app.name}</h4>
                      <span className="job-post-id-badge">
                        <FontAwesomeIcon icon={faCalendarAlt} className="me-1" /> Applied: {app.applied_time || "N/A"}
                      </span>
                    </div>
                    <div className="job-post-category-icon">
                      <FontAwesomeIcon icon={faUser} />
                    </div>
                  </div>

                  <div className="job-post-details-section">
                    <div className="post-detail-row">
                      <FontAwesomeIcon icon={faVenusMars} className="post-detail-icon" />
                      <span className="post-detail-label">Gender</span>
                      <span className="post-detail-value">{app.gender || "Not Specified"}</span>
                    </div>

                    <div className="post-detail-row">
                      <FontAwesomeIcon icon={faUser} className="post-detail-icon" />
                      <span className="post-detail-label">Age</span>
                      <span className="post-detail-value">{app.age || "N/A"}</span>
                    </div>

                    <div className="post-detail-row">
                      <FontAwesomeIcon icon={faPhone} className="post-detail-icon" />
                      <span className="post-detail-label">Phone</span>
                      <span className="post-detail-value">{app.phone || "N/A"}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white" style={{ borderTop: "1px solid #f1f5f9" }}>


                    <div className="offer-card-button-container d-flex flex-row gap-2 mt-3">
                      <Tooltip title="Get an instant compatibility analysis between this candidate and the job requirements." arrow placement="top">
                        <Button
                          variant="primary"
                          className="ai-action-btn flex-grow-1 btn-ai-hover"
                          disabled={loadingFitId === app.candidate_id}
                          onClick={() => getFitReport(app)}
                        >
                          {loadingFitId === app.candidate_id ? (
                            <>
                              <Spinner as="span" animation="border" size="sm" className="me-2" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <LuSparkles size={22} className="me-2" /> Check Fit Report
                            </>
                          )}
                        </Button>
                      </Tooltip>

                      <Button
                        variant={sentOffers.has(app.candidate_id || app._id) ? "secondary" : "success"}
                        className={sentOffers.has(app.candidate_id || app._id) ? "offer-btn-sent flex-grow-1" : "offer-btn-success flex-grow-1"}
                        style={{ fontSize: '0.9rem' }}
                        disabled={loadingOfferId === (app.candidate_id || app._id) || sentOffers.has(app.candidate_id || app._id)}
                        onClick={() => handleSendOfferClick(app)}
                      >
                        {loadingOfferId === (app.candidate_id || app._id) ? (
                          <>
                            <Spinner as="span" animation="border" size="sm" className="me-2" />
                            Wait...
                          </>
                        ) : sentOffers.has(app.candidate_id || app._id) ? (
                          <>
                            <FontAwesomeIcon icon={faCheckCircle} className="me-2" /> Offer Sent
                          </>
                        ) : (
                          "Send Offer"
                        )}
                      </Button>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#6c757d', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                      <LuSparkles size={12} /> AI evaluates candidate-job fit before you decide
                    </span>

                    {report?.scores?.[0] && (
                      <Card className="mt-3 p-3 bg-light border-0 shadow-none">
                        <h6 className="fw-bold">Compatibility</h6>
                        {Object.entries(report.scores[0]).map(([k, v]) => (
                          <div key={k} className="d-flex justify-content-between small">
                            <span>{prettyName(k)}</span>
                            <strong>{v ?? "N/A"}%</strong>
                          </div>
                        ))}
                      </Card>
                    )}

                    {report?.full_report && (
                      <div className="mt-3 p-3 bg-white border border-light rounded small overflow-auto" style={{ maxHeight: "200px" }}>
                        <h6 className="fw-bold text-navy">Full Report</h6>
                        {Object.entries(report.full_report).map(([section, content]) => (
                          <div key={section} className="mb-2">
                            <strong>{section.replace(/_/g, " ")}</strong>
                            <div className="ms-1">{renderValue(content)}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );

            })
          ) : (
            <p className="no-offers-text">No applicants yet.</p>
          )}
        </div>
      </div>


      <Footer />

      {/* MUI Confirmation Dialog */}
      <Dialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        PaperProps={{
          style: {
            borderRadius: "12px",
            padding: "8px",
          },
        }}
      >
        <DialogTitle style={{ fontWeight: "600" }}>Confirm Job Offer</DialogTitle>
        <DialogContent>
          <DialogContentText style={{ color: "#504c4cff" }}>
            Are you sure you want to send a formal job offer to <strong>{selectedCandidate?.name}</strong>?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenConfirm(false)}
            variant="secondary"
            className="me-2"
            style={{ textTransform: "none", backgroundColor: '#6c757d', color: 'white' }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmSendOffer}
            className="small-btn submit-btn"
            style={{ borderRadius: "8px", textTransform: "none", minWidth: "120px", backgroundColor: '#0d3775', border: 'none', color: 'white' }}
          >
            Yes, Send Offer
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ViewApplicantsData;
