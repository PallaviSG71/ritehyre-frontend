import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Footer from "../components/footer";
import ToastNotification from "../components/ToastNotification";
import TrackUserHistory from "../components/trackuserhistory";
import Spinner from "react-bootstrap/Spinner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMapMarkerAlt, faWallet, faCalendarAlt, faBriefcase, faInfoCircle, faUsers, faChevronRight, faFileInvoice } from "@fortawesome/free-solid-svg-icons";
import "./viewjobpostings.css";


function ViewJobPostings() {
  const [data, setData] = useState([]);
  const [jobdata, setJobData] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [ifgetJobDetailsResponse, setIfgetJobDetailsResponse] = useState(false);
  const [ifApplicantDetails, setIfApplicantDetails] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const dictionaryToArrayOfObjects = (dictionary) => {
    return Object.entries(dictionary).map(([key, value]) => ({ key, value }));
  };

  useEffect(() => {
    const getJobDetails = async () => {
      const recruiterID = sessionStorage.getItem("id");
      setLoading(true);

      try {
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/getjobdetails/",
          {
            method: "POST",
            body: JSON.stringify({ recruiterid: recruiterID }),
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        const ResponseData = await response.json();

        if ("errmsg" in ResponseData) {
          setIfgetJobDetailsResponse(true);
          setAlertMessage(ResponseData.errmsg);
          setVariant("danger");
          setJobData(false);
        } else {
          // ResponseData["jobs"] is already an array in modern backend
          const jobsArray = Array.isArray(ResponseData["jobs"]) 
            ? ResponseData["jobs"] 
            : Object.values(ResponseData["jobs"] || {});
            
          // Reverse the array so the most recently posted jobs appear at the top
          setData([...jobsArray].reverse());
          setJobData(true);
        }
      } catch (error) {
        console.error("Error fetching job details:", error);
      } finally {
        setLoading(false);
      }
    };
    getJobDetails();
  }, []);

  return (
    <div className="view-jobs-page">
      {sessionStorage.type === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? (
          <RecruiterMemberNavbar />
        ) : (
          <Recruiternavbar />
        )
      ) : sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}
      <ToastNotification
        show={ifgetJobDetailsResponse || ifApplicantDetails}
        onClose={() => {
          setIfgetJobDetailsResponse(false);
          setIfApplicantDetails(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="view-jobs-container">
        <div className="view-jobs-header-section text-center mb-5">
          {/* <FontAwesomeIcon icon={faBriefcase} size="3x" style={{ color: '#19183B', marginBottom: '20px' }} /> */}
          <h1 className="view-jobs-title">Jobs Posted by You</h1>
          <p className="view-jobs-subtitle">Manage your active job postings and monitor candidate applications in real-time.</p>
        </div>



        <div className="jobs-content-wrapper">
          {loading ? (
            <div style={{ textAlign: "center", padding: "100px 0" }}>
              <Spinner animation="border" variant="primary" />
              <p style={{ marginTop: "20px", color: "#64748b", fontWeight: "600" }}>Loading your job postings...</p>
            </div>
          ) : jobdata === true && data.length > 0 ? (
            <div className="jobs-grid-premium">
              {data.map((job, index) => (
                <div
                  className="job-posting-premium-card"
                  key={index}
                  onClick={() => {
                    sessionStorage.setItem("jobdetails", JSON.stringify(job));
                    navigate("/jobfulldetails/" + job.job_id)
                  }}
                >
                  <div className="posting-card-top-header">
                    <div>
                      <h4 className="job-post-main-title">
                        {job.job_title && job.job_title !== "Not Specified"
                          ? job.job_title
                          : (job.jobdesignation && job.jobdesignation !== "Not Specified" ? job.jobdesignation : "Untitled Role")}
                      </h4>
                      <span className="job-post-id-badge">
                        ID: {job.job_id ? (job.job_id.length > 10 ? job.job_id.substring(0, 8) + '...' : job.job_id) : 'N/A'}
                      </span>
                    </div>
                    <div className="job-post-category-icon">
                      <FontAwesomeIcon icon={faFileInvoice} />
                    </div>
                  </div>

                  <div className="job-post-details-section">
                    <div className="post-detail-row">
                      <FontAwesomeIcon icon={faMapMarkerAlt} className="post-detail-icon" />
                      <span className="post-detail-label">Location</span>
                      <span className="post-detail-value">{job.location && job.location !== "Not Specified" ? job.location : "Remote / Not Specified"}</span>
                    </div>

                    <div className="post-detail-row">
                      <FontAwesomeIcon icon={faWallet} className="post-detail-icon" />
                      <span className="post-detail-label">Salary/CTC</span>
                      <span className="post-detail-value">{(job.ctc || job.salary) && (job.ctc !== "Not Specified" && job.salary !== "Not Specified") ? (job.ctc || job.salary) : "Competitive"}</span>
                    </div>

                    <div className="post-detail-row">
                      <FontAwesomeIcon icon={faCalendarAlt} className="post-detail-icon" />
                      <span className="post-detail-label">Posted On</span>
                      <span className="post-detail-value">{job.posted_on && job.posted_on !== "Not Specified" ? job.posted_on : "Recent"}</span>
                    </div>
                  </div>

                  <div className="job-post-footer-actions">
                    <div className="applicant-stat-pill">
                      <FontAwesomeIcon icon={faUsers} className="me-2" />
                      {job.applicants_count !== undefined ? job.applicants_count : 0} Candidates
                    </div>
                    <div className="view-details-action">
                      View Details
                      <FontAwesomeIcon icon={faChevronRight} className="ms-2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

          ) : (
            <div className="no-jobs-wrapper">
              <div style={{ marginBottom: "20px" }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </div>
              <h3>No job postings found</h3>
              <p style={{ color: "#64748b", marginBottom: "30px" }}>You haven't posted any jobs yet. Start by uploading a job description or manually posting a job.</p>
              <button
                className="post-job-btn"
                onClick={() => navigate("/dragordrop")}
              >
                Post Your First Job
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
      <TrackUserHistory
        type={sessionStorage.getItem("type")}
        id={sessionStorage.getItem("id")}
        pathname={location.pathname}
        event="view_job_postings"
      />
    </div>
  );
}


export default ViewJobPostings;
