import { useEffect } from "react";
import Candidatenavbar from "../components/candidatenavbar";
import Recruiternavbar from "../components/recruiternavbar";
import Companynavbar from "../components/companynavbar";
import CenterDivider from "../components/divider";
import Footer from "../components/footer";
import { useState } from "react";
import TrackUserHistory from "../components/trackuserhistory";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ToastNotification from "../components/ToastNotification";
import ConfirmationModal from "../components/ConfirmationModal";
import { Button, Badge, Spinner, Card, ListGroup, Dropdown, OverlayTrigger, Tooltip, Popover } from "react-bootstrap";
import {
  LuMapPin, LuBriefcase, LuClock, LuCircleDollarSign, LuActivity,
  LuFileText, LuCircleCheck, LuCircleX, LuSparkles,
  LuBuilding2, LuUsers, LuArrowLeft, LuChevronRight, LuCalendar, LuDownload, LuRefreshCw
} from 'react-icons/lu';
import "./JobFullDetails.css";


function JobFullDetails() {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const location = useLocation();
  const candidateId = sessionStorage.getItem("id");
  const userType = sessionStorage.getItem("type");

  const [recruiterData, setrecruiterData] = useState({});
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [ifJobAppliedResponse, setIfJobAppliedResponse] = useState(false);
  const [jobdetails, setjobdetails] = useState({});
  const [ifOffereeResponse, setIfOffereeResponse] = useState(false);
  const [offereemsg, setOffereeMsg] = useState("");
  const [matchedCandidates, setMatchedCandidates] = useState([]);
  const [matchLoading, setMatchLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [compatibilityLoading, setCompatibilityLoading] = useState(false);
  const [compatibilityData, setCompatibilityData] = useState(() => {
    const cached = localStorage.getItem(`fit_report_${jobId}_${candidateId}`);
    return cached ? JSON.parse(cached) : null;
  });
  const [alreadyApplied, setAlreadyApplied] = useState(() => {
    return localStorage.getItem(`applied_${jobId}_${candidateId}`) === "true";
  });
  const navigateToscoresPage = () => {
    navigate("/candidatecompatibility", { state: { viewMode: 'scores', report: compatibilityData } });
  };

  const renderValue = (key, value) => {
    const isNumericKey = !isNaN(key) && String(key).trim() !== "";
    // Standardized key mapping for better labels
    const keyLabels = {
      "jobtitle": "Job Title",
      "companyname": "Company Name",
      "ctc": "CTC / Salary",
      "workmode": "Work Mode",
      "noticeperiod": "Notice Period",
      "timings": "Work Timings",
      "location": "Job Location",
      "gender": "Gender Preference",
      "agelimit": "Age Limit",
      "abouttherole": "About the Role",
      "keyresponsibilities": "Key Responsibilities",
      "requiredexperience": "Required Skills & Experience",
      "overallexperience": "Overall Experience",
      "musthaverequirements": "Must-Have Requirements",
      "goodtohaverequirements": "Good-to-Have Requirements",
      "qualifications": "Educational Qualifications",
      "companywebsite": "Company Website",
      "companyemail": "Company Email",
      "job_title": "Job Title",
      "company_name": "Company Name",
      "job_designation": "Designation",
      "jobdesignation": "Designation",
      "posted_on": "Posted On",
      "posted_date": "Posted On"
    };

    const hideKeys = [
      "job_id", "job_title", "company_name", "posted_by", "_id", "id", "poster_id",
      "job_domain", "domains", "match_score", "matching_domains", "company_id",
      "jd_id", "job_designation", "posted_on", "match_percentage",
      "applicants", "applications", "candidates", "applied_candidates"
    ];

    if (
      hideKeys.includes(key.toLowerCase()) ||
      key.toLowerCase().includes("applies")
    ) {
      return null;
    }

    // Fallback for empty/missing values as requested by user
    let displayValue = value;
    if (
      !value ||
      value === "Not Specified" ||
      value === "None" ||
      (Array.isArray(value) && value.length === 0) ||
      (typeof value === 'string' && value.trim() === "")
    ) {
      displayValue = "N/A";
    }

    const word = keyLabels[key.toLowerCase()] || key.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());

    // Function to render content as vertical bullet boxes (for lists)
    const renderAsList = (content) => {
      if (content === "N/A") return <div className="detail-content text-muted">N/A</div>;

      let items = [];
      if (Array.isArray(content)) {
        items = content;
      } else {
        items = String(content).split(/[•\n\r|;]+/).map(i => i.trim()).filter(i => i.length > 0);
      }

      if (items.length === 0) return <div className="detail-content text-muted">N/A</div>;

      return (
        <div className="bullet-list-container">
          {items.map((item, i) => {
            if (typeof item === 'object' && item !== null) return null;
            return (
              <div key={i} className="bullet-item-box">
                <span className="bullet-dot">•</span>
                <span className="bullet-text">{item}</span>
              </div>
            );
          })}
        </div>
      );
    };

    // Card-style for individual fields (as seen in screenshot)
    const renderAsCard = (label, val) => (
      <div key={key} className="detail-value-card">
        <strong className="detail-label">{label}</strong>
        <div className={`detail-content ${val === "N/A" ? "text-muted" : ""}`}>{val}</div>
      </div>
    );

    const isExperienceField = key.toLowerCase().includes("experience");

    if (typeof displayValue === "string" || typeof displayValue === "number" || (isExperienceField && Array.isArray(displayValue))) {
      const isListCandidate = ["responsibilities", "skills", "requirements", "qualification"].some(k => key.toLowerCase().includes(k)) && !isExperienceField;

      const finalValue = (isExperienceField && Array.isArray(displayValue))
        ? displayValue.join(", ")
        : displayValue;

      if (isListCandidate && finalValue !== "N/A") {
        return (
          <div key={key} style={{ marginBottom: '30px', width: '100%' }}>
            <strong className="highlight-label" style={{ color: '#64748b', marginBottom: '10px', display: 'block' }}>{word}</strong>
            {renderAsList(finalValue)}
          </div>
        );
      }
      return renderAsCard(word, finalValue);
    }

    if (Array.isArray(displayValue)) {
      return (
        <div key={key} style={{ marginBottom: '30px', width: '100%' }}>
          <strong className="highlight-label" style={{ color: '#64748b', marginBottom: '10px', display: 'block' }}>{word}</strong>
          {renderAsList(displayValue)}
        </div>
      );
    }

    if (typeof value === "object" && value !== null) {
      return (
        <div key={key} className="my-3">
          {!isNumericKey && <Card.Title style={{ fontSize: '1.1rem' }}>{word}</Card.Title>}
          {Object.entries(value).map(([subkey, subvalue]) => renderValue(subkey, subvalue))}
        </div>
      );
    }

    return null;
  };

    const fetchJobDetails = async () => {
      if (!jobId) return;
      try {
        const response = await fetch("http://127.0.0.1:8000/ritehyre/getjobbyjobid/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify({ jobid: jobId }),
        });

        if (response.ok) {
          const responseData = await response.json();

          // Preserve AI match data from session storage since it's dynamically calculated on the homepage
          let mergedJobDetails = responseData.job_details;
          const storedJobDetails = sessionStorage.getItem("jobdetails");
          if (storedJobDetails && storedJobDetails !== "undefined") {
            const cachedJob = JSON.parse(storedJobDetails);
            mergedJobDetails = {
              ...responseData.job_details,
              match_score: cachedJob.match_score || responseData.job_details.match_score,
              matching_domains: cachedJob.matching_domains || responseData.job_details.matching_domains,
              matching_skills: cachedJob.matching_skills || responseData.job_details.matching_skills,
              domain_matched: cachedJob.domain_matched || responseData.job_details.domain_matched
            };
          }

          setjobdetails(mergedJobDetails);
          setrecruiterData(responseData.recruiter_details || {});
          sessionStorage.setItem("jobdetails", JSON.stringify(mergedJobDetails));
          if (responseData.recruiter_details) {
            sessionStorage.setItem("allrecruiters", JSON.stringify([responseData.recruiter_details]));
          }

          if (sessionStorage.getItem("type") === "candidate") {
            setAlreadyApplied(responseData.already_applied);
            if (responseData.already_applied) {
              localStorage.setItem(`applied_${jobId}_${candidateId}`, "true");
              fetchCompatibility(mergedJobDetails);
            }
          }
          return mergedJobDetails;
        }
      } catch (error) {
        console.error("Error fetching job details:", error);
      }
      return null;
    };

  useEffect(() => {
    fetchJobDetails();
  }, [jobId, candidateId]);

  const fetchCompatibility = async (passedDetails = null, forceRefresh = false) => {
    if (sessionStorage.getItem("type") !== "candidate") return;
    const currentDetails = passedDetails || jobdetails;
    if (!currentDetails?.job_id) return;

    setCompatibilityLoading(true);
    
    // Check localStorage cache first to avoid unnecessary API calls
    if (!forceRefresh && jobId && candidateId) {
      const jobIdStr = String(jobId);
      const candidateIdStr = String(candidateId);
      const cachedStr = localStorage.getItem(`fit_report_${jobIdStr}_${candidateIdStr}`) || 
                        localStorage.getItem(`fit_report_${jobIdStr.replace(/ /g, "-")}_${candidateIdStr}`);
      if (cachedStr) {
        try {
          const parsed = JSON.parse(cachedStr);
          if (parsed && parsed.full_report) {
            setCompatibilityData(parsed);
            setCompatibilityLoading(false);
            return;
          }
        } catch(e) {
          console.error("Error parsing cached compatibility:", e);
        }
      }
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/checkcompatibility/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify({
            id: candidateId,
            job_details: currentDetails,
            force_refresh: forceRefresh
          }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        setCompatibilityData(data);
        if (data && data.full_report) {
          localStorage.setItem(`fit_report_${jobId}_${candidateId}`, JSON.stringify(data));
          // Also save with normalized ID if it contains spaces
          if (String(jobId).includes(" ")) {
            localStorage.setItem(`fit_report_${String(jobId).replace(/ /g, "-")}_${candidateId}`, JSON.stringify(data));
          }
        }
      }
    } catch (error) {
      console.error("Error fetching compatibility:", error);
    } finally {
      setCompatibilityLoading(false);
    }
  };

  useEffect(() => {
    if (alreadyApplied && jobdetails?.job_id && !compatibilityData && !compatibilityLoading) {
      fetchCompatibility();
    }
  }, [alreadyApplied, jobdetails]);

  useEffect(() => {
    const userType = sessionStorage.getItem("type");
    if (!(jobdetails?.job_id || jobId) || userType === "candidate") return;

    const fetchMatchedCandidates = async () => {
      setMatchLoading(true);
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/matchcandidatesforjd/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Token " + sessionStorage.getItem("authtoken"),
            },
            body: JSON.stringify({ jobid: jobdetails["job_id"] || jobId }),
          }
        );
        if (response.ok) {
          const data = await response.json();
          setMatchedCandidates(data.matched_candidates || []);
        }
      } catch (error) {
        console.error("Error fetching matched candidates:", error);
      } finally {
        setMatchLoading(false);
      }
    };

    fetchMatchedCandidates();
  }, [jobdetails, jobId]);

  async function getApplicantDetails() {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/getapplicantdetails/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify({
            id: candidateId,
            client_type: sessionStorage.getItem("type"),
            jobid: jobdetails["job_id"] || jobId,
          }),
        },
      );

      const responseData = await response.json();
      if ("errmsg" in responseData) {
        setAlertMessage(responseData.errmsg);
        window.scrollTo(0, 0);
        setVariant("danger");
        setIfJobAppliedResponse(true);
      } else {
        if (responseData.applicants === undefined) {
          navigate("/viewapplicantsdata", {
            state: { applicants: {}, jobdetails: jobdetails },
          });
        } else {
          navigate("/viewapplicantsdata", {
            state: { applicants: responseData.applicants, jobdetails: jobdetails },
          });
        }
      }
    } catch (error) {
      console.error(error);
    }
  }

  const downloadReport = async (candidate, reportType, format) => {
    // Show loading state if possible
    setAlertMessage(`Generating ${reportType} Report via AI Matching Engine... Please wait.`);
    setVariant("info");
    setIfJobAppliedResponse(true);

    try {
      const endpoint = reportType === 'Fit'
        ? "http://127.0.0.1:8000/ritehyre/checkcompatibility/"
        : "http://127.0.0.1:8000/ritehyre/generate_criteria_report/";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Token " + sessionStorage.getItem("authtoken"),
        },
        body: JSON.stringify({
          id: candidate.search_id,
          job_details: jobdetails
        }),
      });

      if (!response.ok) throw new Error("Failed to generate report from AI engine");

      const resData = await response.json();
      const report = reportType === 'Fit' ? resData.full_report : resData.report;

      if (!report) throw new Error("No report data received from AI");

      const timestamp = new Date().toLocaleDateString().replace(/\//g, '-');
      const baseFileName = `${candidate.candidate_name.replace(/\s+/g, '_')}_${reportType}_Report_${timestamp}`;

      if (format === 'json') {
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseFileName}.json`;
        link.click();
        URL.revokeObjectURL(url);
      } else if (format === 'excel') {
        let csvContent = "";
        if (reportType === 'Fit') {
          csvContent = "Section,Metric,Score,Details\n";
          Object.entries(report).forEach(([section, data]) => {
            if (typeof data === 'object' && data !== null) {
              const score = data.score_percentage || data.proficiency_must_have_score || "N/A";
              const summary = (data.fit_score_summary || data.analysis || data.analysis_of_must_have_score || "").replace(/"/g, '""');
              csvContent += `"${section}","Overall Score","${score}","${summary}"\n`;

              if (data.pointers_that_affect_fit_score || data.pointers_that_affect_experience_relevance_index || data.pointers_that_affect_must_have_score) {
                const pointers = (data.pointers_that_affect_fit_score || data.pointers_that_affect_experience_relevance_index || data.pointers_that_affect_must_have_score || []);
                pointers.forEach(p => {
                  csvContent += `"${section}","Key Pointer","","${p.replace(/"/g, '""')}"\n`;
                });
              }
            }
          });
        } else {
          csvContent = "Category,Criteria,Score,Justification\n";
          (report.criteria_scores || []).forEach(c => {
            csvContent += `"${c.category}","${c.criteria}","${c.score}","${c.justification.replace(/"/g, '""')}"\n`;
          });
          csvContent += `"\nOverall Assessment","","${report.total_score_percent}%","${(report.comments || "").replace(/"/g, '""')}"\n`;
        }

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseFileName}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      }

      setAlertMessage(`${reportType} Report downloaded successfully.`);
      setVariant("success");
    } catch (error) {
      console.error(`Error downloading ${reportType} report:`, error);
      setAlertMessage(`Failed to generate AI report: ${error.message}`);
      setVariant("danger");
    }
  };


  async function getCandidateAndOfferDetails() {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/getcandidateandofferdetails/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify({ jobid: jobdetails["job_id"] || jobId }),
        },
      );

      const responseData = await response.json();
      if ("successmsg" in responseData) {
        if (responseData["details"].length === 0) {
          setAlertMessage("No candidates have been offered for this role yet.");
          setVariant("info");
          setIfJobAppliedResponse(true);
        } else {
          sessionStorage.setItem("jobId", jobdetails?.job_id || jobId);
          sessionStorage.setItem("job_details", JSON.stringify(jobdetails));
          sessionStorage.setItem(
            "offereedetails",
            JSON.stringify(responseData.details),
          );
          navigate("/viewoffereedetails");
        }
      } else if ("errmsg" in responseData) {
        setAlertMessage(responseData["errmsg"]);
        setVariant("danger");
        setIfJobAppliedResponse(true);
      }
    } catch (error) {
      console.error(error);
    }
  }

  const handleConfirmApplication = async () => {
    setShowConfirmModal(false);
    if (!candidateId) {
      setIfJobAppliedResponse(true);
      setAlertMessage("Session expired or user not found. Please log in again.");
      setVariant("danger");
      return;
    }
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/applytojob/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify({
            phonenumber: candidateId,
            recruitername: recruiterData["recruiter_name"],
            companyname: recruiterData["company_name"],
            jobtitle: jobdetails["job_title"],
            recruiteremail: recruiterData["recruiter_email"],
            jobid: jobdetails["job_id"] || jobId,
          }),
        },
      );

      if (response.ok) {
        window.scrollTo(0, 0);
        const responseData = await response.json();
        setIfJobAppliedResponse(true);
        if ("successmsg" in responseData || "msg" in responseData) {
          setAlertMessage(responseData.successmsg || responseData.msg);
          setVariant("primary");
          setAlreadyApplied(true);
          const storageJobId = jobdetails["job_id"] || jobId;
          localStorage.setItem(`applied_${storageJobId}_${candidateId}`, "true");
          if (String(storageJobId).includes(" ")) {
            localStorage.setItem(`applied_${String(storageJobId).replace(/ /g, "-")}_${candidateId}`, "true");
          }
          
          const freshDetails = await fetchJobDetails();
          fetchCompatibility(freshDetails || jobdetails);
        } else if ("alertmsg" in responseData) {
          setAlertMessage(responseData.alertmsg);
          setVariant("warning");
          if (responseData.alertmsg.toLowerCase().includes("already applied")) {
            setAlreadyApplied(true);
            const storageJobId = jobdetails["job_id"] || jobId;
            localStorage.setItem(`applied_${storageJobId}_${candidateId}`, "true");
            if (String(storageJobId).includes(" ")) {
              localStorage.setItem(`applied_${String(storageJobId).replace(/ /g, "-")}_${candidateId}`, "true");
            }
            fetchCompatibility();
          }
        } else if ("errmsg" in responseData) {
          setAlertMessage(responseData.errmsg);
          setVariant("danger");
        }
      } else {
        const errorData = await response.json();
        setIfJobAppliedResponse(true);
        if ("alertmsg" in errorData) {
          setAlertMessage(errorData.alertmsg);
          setVariant("warning");
          if (errorData.alertmsg.toLowerCase().includes("already applied")) {
            setAlreadyApplied(true);
            localStorage.setItem(`applied_${jobdetails["job_id"] || jobId}_${candidateId}`, "true");
            fetchCompatibility();
          }
        } else if ("errmsg" in errorData) {
          setAlertMessage(errorData.errmsg);
          setVariant("danger");
        } else {
          setAlertMessage("Something went wrong. Please try again.");
          setVariant("danger");
        }
        console.error("Error applying to job:", errorData);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  async function jobApply(e) {
    e.preventDefault();
    setShowConfirmModal(true);
  }

  const jobTitle = jobdetails?.job_title || jobdetails?.jobtitle || jobdetails?.jobdesignation || "Job Opportunity";
  const companyName = recruiterData?.company_name || jobdetails?.companyname || jobdetails?.company_name || "Enterprise Partner";

  return (
    <div className="job-page">
      {sessionStorage.getItem("type") === "candidate" ? (
        <Candidatenavbar />
      ) : sessionStorage.getItem("type") === "recruiter" ? (
        <Recruiternavbar />
      ) : (
        <Companynavbar />
      )}

      <ToastNotification
        show={ifJobAppliedResponse}
        onClose={() => {
          setIfJobAppliedResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="job-details-premium-wrapper">
        <div className="job-header-hero">
          <div className="job-header-content">
            <button onClick={() => navigate(-1)} className="back-button-link">
              <LuArrowLeft size={16} /> Back to Job list
            </button>
            <h1 className="job-main-title">{jobTitle}</h1>
            <div className="job-meta-row">
              <div className="meta-item">
                <LuBuilding2 size={22} color="#60a5fa" />
                <span>{companyName}</span>
              </div>
              <div className="meta-item">
                <LuMapPin size={20} color="#60a5fa" />
                <span>{jobdetails?.location || "Remote"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="content-container">
          {sessionStorage.getItem("type") === "candidate" && alreadyApplied && (
            <Card className="application-status-header-card mb-4">
              <div className="status-badge-row">
                <Badge className="applied-status-badge">
                  <LuCircleCheck size={18} /> Application Submitted Successfully
                </Badge>
                <div className="status-message-wrap">
                  <span className="applied-info-text">You have already applied for this job.</span>
                  <span className="status-subtext">Review your AI-generated compatibility report below.</span>
                </div>
              </div>

              <div className="ccfr-report-preview highlight-applied">
                <div className="ccfr-main-info">
                  <div className="ccfr-score-box">
                    <OverlayTrigger
                      placement="top"
                      overlay={<Tooltip id="view-scores-tooltip">View Scores</Tooltip>}
                    >
                      <div
                        className="ccfr-circular-meter"
                        onClick={navigateToscoresPage}
                        style={{ cursor: 'pointer' }}
                      >
                        <svg viewBox="0 0 100 100">
                          <circle className="meter-bg" cx="50" cy="50" r="45" />
                          <circle
                            className="meter-fill"
                            cx="50" cy="50" r="45"
                            style={{
                              strokeDashoffset: 282.7 - (282.7 * (parseFloat(compatibilityData?.full_report?.["CCFR Score"]?.score_percentage || compatibilityData?.scores?.[0]?.ccfr_score || jobdetails?.match_score || 0) / 100))
                            }}
                          />
                        </svg>
                        <div className="meter-content">
                          <h2 className="ccfr-value">
                            {(compatibilityLoading && !compatibilityData && !jobdetails?.match_score) ? (
                              <Spinner animation="border" size="sm" />
                            ) : (
                              <>
                                {Math.round(compatibilityData?.full_report?.["CCFR Score"]?.score_percentage ||
                                  compatibilityData?.scores?.[0]?.ccfr_score ||
                                  jobdetails?.match_score || 0)}
                                %
                              </>
                            )}
                          </h2>
                          <span className="ccfr-label">CCFR</span>
                        </div>
                      </div>
                    </OverlayTrigger>
                  </div>
                  <div className="ccfr-analysis">
                    <div className="analysis-header-row">
                      <h4 className="analysis-title">AI Compatibility Analysis</h4>
                      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                        <Badge className="ai-engine-badge"><LuSparkles size={12} /> Pro Match Engine</Badge>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="refresh-report-btn"
                          style={{ padding: "2px 8px", fontSize: "12px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "4px" }}
                          onClick={() => {
                            localStorage.removeItem(`fit_report_${jobId}_${candidateId}`);
                            setCompatibilityData(null);
                            fetchCompatibility();
                          }}
                          disabled={compatibilityLoading}
                        >
                          <LuRefreshCw size={12} className={compatibilityLoading ? "fa-spin" : ""} />
                          {compatibilityLoading ? "Analyzing..." : "Refresh Report"}
                        </Button>
                      </div>
                    </div>
                    <p className="ccfr-summary-text">
                      {compatibilityData?.full_report?.summary || "Our AI is meticulously analyzing your technical footprint and professional history against this role's critical requirements..."}
                    </p>

                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Top Highlights Row - Hidden if Applied to prioritize AI Report */}
          {!(sessionStorage.getItem("type") === "candidate" && alreadyApplied) && (
            <div className="highlights-grid">
              <div className="highlight-card">
                <span className="highlight-label">DOMAINS</span>
                <div className="domain-badge-container">
                  {(() => {
                    const domainVal = jobdetails?.job_domain || jobdetails?.domains || jobdetails?.job_category || location.state?.job_domains;
                    if (!domainVal) return <div className="highlight-value">General Role</div>;
                    const domains = Array.isArray(domainVal) ? domainVal : String(domainVal).split(/[•\n\r|;]+/).map(i => i.trim()).filter(i => i.length > 0);
                    return domains.map((d, i) => <Badge key={i} className="domain-pill">{d}</Badge>);
                  })()}
                </div>
              </div>

              {sessionStorage.getItem("type") === "candidate" && (
                <>
                  <OverlayTrigger
                    placement="top"
                    trigger={['hover', 'focus']}
                    delay={{ show: 100, hide: 800 }}
                    overlay={
                      <Popover id="tooltip-candidate-skills" className="matching-skills-tooltip">
                        <Popover.Body style={{ padding: 0 }}>
                          <div className="tooltip-header-premium">
                            <LuSparkles size={16} color="#38bdf8" /> Matching Skills
                          </div>
                          <div className="skills-list-premium">
                            {(() => {
                              const mSkills = jobdetails?.matching_skills || location.state?.matching_skills;
                              const skillsArray = Array.isArray(mSkills)
                                ? mSkills
                                : (typeof mSkills === 'string' ? mSkills.split(',').map(s => s.trim()) : []);

                              if (skillsArray.length > 0) {
                                return skillsArray.map((skill, i) => (
                                  <div key={i} className="skill-match-item">
                                    <div className="skill-icon-wrap"><LuCircleCheck size={14} /></div>
                                    <span>{skill}</span>
                                  </div>
                                ));
                              }
                              return <div className="no-skills-msg">No matching skills data available</div>;
                            })()}
                          </div>
                        </Popover.Body>
                      </Popover>
                    }
                  >
                    <div className="highlight-card" style={{ cursor: 'help', transition: 'transform 0.2s ease' }}>
                      <span className="highlight-label">MATCH SCORE</span>
                      <div className="highlight-value score">
                        {jobdetails?.match_score || location.state?.match_score || 0}
                        %
                      </div>
                    </div>
                  </OverlayTrigger>
                  <div className="highlight-card">
                    <span className="highlight-label">MATCHING DOMAINS</span>
                    <div className="domain-badge-container">
                      {(() => {
                        const mDomainVal = jobdetails?.matching_domains || location.state?.matching_domains;
                        if (!mDomainVal || mDomainVal === "No Match Data") return <div className="highlight-value">No Match Data</div>;
                        const mDomains = Array.isArray(mDomainVal) ? mDomainVal : String(mDomainVal).split(/[•\n\r|;]+/).map(i => i.trim()).filter(i => i.length > 0);
                        return mDomains.map((d, i) => <Badge key={i} className="domain-pill">{d}</Badge>);
                      })()}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Main Sections */}
          <div className="sections-stack">
            <Card className="premium-section-card">
              <div className="section-header">
                <LuClock size={22} color="#0e2c5cf" />
                <h3 className="section-title">Overview</h3>
              </div>
              <div className="section-body">
                <div className="overview-grid">
                  {["ctc", "timings", "location", "workmode", "noticeperiod", "gender", "agelimit", "overallexperience"].map(key => {
                    // Try to find the actual key in jobdetails that matches (case-insensitive and ignoring underscores)
                    const normalizedTarget = key.toLowerCase().replace(/_/g, '');
                    const actualKey = Object.keys(jobdetails).find(k => 
                      k.toLowerCase() === key.toLowerCase() || 
                      k.toLowerCase().replace(/_/g, '') === normalizedTarget
                    ) || key;
                    return renderValue(actualKey, jobdetails[actualKey]);
                  })}
                </div>
              </div>
            </Card>

            {/* About the Role Section */}
            <Card className="premium-section-card">
              <div className="section-body">
                <strong className="highlight-label" style={{ color: '#64748b', marginBottom: '10px', display: 'block' }}>ABOUT THE ROLE</strong>
                <div className="bullet-list-container">
                  <p className="details-text-paragraph" style={{ whiteSpace: 'pre-wrap', color: (!jobdetails.abouttherole || jobdetails.abouttherole === "Not Specified") ? '#94a3b8' : 'inherit', margin: 0 }}>
                    {(!jobdetails.abouttherole || jobdetails.abouttherole === "Not Specified") ? "N/A" : jobdetails.abouttherole}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="premium-section-card">
              <div className="section-body">
                {["keyresponsibilities", "requiredexperience", "musthaverequirements", "goodtohaverequirements", "qualifications", "companywebsite", "companyemail"].map(key => {
                  const normalizedTarget = key.toLowerCase().replace(/_/g, '');
                  const actualKey = Object.keys(jobdetails).find(k => 
                    k.toLowerCase() === key.toLowerCase() || 
                    k.toLowerCase().replace(/_/g, '') === normalizedTarget
                  ) || key;
                  return renderValue(actualKey, jobdetails[actualKey]);
                })}

                {/* Poster & System Information */}
                <div className="poster-info-summary" style={{ marginTop: '40px', paddingTop: '30px', borderTop: '1px solid #f1f5f9' }}>
                  {["poster_name", "poster_email", "posted_date", "created_at"].map(key =>
                    jobdetails[key] ? renderValue(key, jobdetails[key]) : null
                  )}
                </div>

                <div className="actions-footer">
                  {sessionStorage.getItem("type") === 'candidate' ? (
                    <>
                      <Button
                        onClick={alreadyApplied ? null : jobApply}
                        className={`apply-button-premium ${alreadyApplied ? 'applied' : ''}`}
                        disabled={alreadyApplied}
                      >
                        {alreadyApplied ? (
                          <><LuCircleCheck size={22} /> Applied</>
                        ) : (
                          <>Apply to this job <LuChevronRight size={22} /></>
                        )}
                      </Button>
                    </>
                  ) : (sessionStorage.getItem("type") === 'recruiter' || sessionStorage.getItem("type") === 'company') ? (
                    <div className="recruiter-actions-container">
                      <Button onClick={getApplicantDetails} className="recruiter-action-btn view-applicants">
                        <LuUsers size={20} /> View Applicants
                      </Button>
                      <Button onClick={getCandidateAndOfferDetails} className="recruiter-action-btn view-offers">
                        <LuCircleCheck size={20} /> Offered Candidates
                      </Button>
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>

            {/* Matched Candidates */}
            {(sessionStorage.getItem("type") === "recruiter" || sessionStorage.getItem("type") === "company") && (
              <div style={{ marginTop: '20px' }}>
                <div className="match-section-header">
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>AI Best Match Candidates</h3>
                  <Badge bg="primary" style={{ padding: '8px 16px', borderRadius: '99px', fontSize: '0.85rem' }}>Cutoff: 75% Match</Badge>
                </div>
                {matchLoading ? (
                  <div style={{ textAlign: "center", padding: "80px", background: "white", borderRadius: "24px", boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
                    <Spinner animation="border" variant="primary" role="status" size="lg" />
                    <p style={{ marginTop: "20px", fontWeight: "600", color: "#64748b" }}>Analyzing profiles...</p>
                  </div>
                ) : matchedCandidates.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px", background: "#f1f5f9", borderRadius: "20px", border: '2px dashed #cbd5e1' }}>
                    <p style={{ color: "#94a3b8", fontWeight: '500' }}>No matching candidates found.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {matchedCandidates.map((candidate, index) => (
                      <Card key={index} className="match-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: 'relative' }}>
                          <div style={{ flex: 1 }}>
                            <h4 style={{ margin: "0 0 5px", fontWeight: "800", color: "#1e293b", fontSize: '1.25rem' }}>{candidate.candidate_name}</h4>
                            <div style={{ fontSize: '0.95rem', color: '#64748b', marginBottom: '15px' }}>
                              {candidate.latest_designation || "Senior Professional"}
                              {candidate.latest_company && <span style={{ opacity: 0.7 }}> • {candidate.latest_company}</span>}
                            </div>
                            {candidate.matching_skills && candidate.matching_skills.length > 0 && (
                              <div style={{ marginBottom: '12px' }}>
                                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <LuCircleCheck size={16} color="#10b981" /> Matching Skills
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                  {candidate.matching_skills.map((skill, i) => (
                                    <Badge key={`match-${i}`} className="domain-pill" style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', fontSize: '0.75rem' }}>
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {candidate.missing_skills && candidate.missing_skills.length > 0 && (
                              <div>
                                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <LuCircleX size={16} color="#ef4444" /> Missing Skills
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                  {candidate.missing_skills.map((skill, i) => (
                                    <Badge key={`miss-${i}`} className="missing-skill-pill" style={{ fontSize: '0.75rem' }}>
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          <OverlayTrigger
                            placement="top"
                            trigger={['hover', 'focus']}
                            delay={{ show: 100, hide: 800 }}
                            overlay={
                              <Popover id={`tooltip-skills-${index}`} className="matching-skills-tooltip">
                                <Popover.Body style={{ padding: 0 }}>
                                  <div className="tooltip-header-premium">
                                    <LuSparkles size={16} color="#38bdf8" /> Matching Skills
                                  </div>
                                  <div className="skills-list-premium">
                                    {candidate.matching_skills && candidate.matching_skills.length > 0 ? (
                                      candidate.matching_skills.map((skill, i) => (
                                        <div key={`match-${i}`} className="skill-match-item">
                                          <div className="skill-icon-wrap"><LuCircleCheck size={14} /></div>
                                          <span>{skill}</span>
                                        </div>
                                      ))
                                    ) : (
                                      <div className="no-skills-msg">No specific matching skills identified</div>
                                    )}
                                  </div>

                                  {candidate.missing_skills && candidate.missing_skills.length > 0 && (
                                    <>
                                      <div className="tooltip-header-premium" style={{ borderTop: '1px solid #e2e8f0', marginTop: '8px', paddingTop: '8px', color: '#ef4444' }}>
                                        <LuCircleX size={16} /> Missing Skills
                                      </div>
                                      <div className="skills-list-premium">
                                        {candidate.missing_skills.map((skill, i) => (
                                          <div key={`miss-${i}`} className="skill-match-item" style={{ color: '#ef4444' }}>
                                            <div className="skill-icon-wrap" style={{ background: '#fef2f2', color: '#ef4444' }}><LuCircleX size={14} /></div>
                                            <span>{skill}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </>
                                  )}
                                </Popover.Body>
                              </Popover>
                            }
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: '30px', minWidth: '100px', cursor: 'help' }}>
                              <div style={{
                                position: 'relative',
                                width: '84px',
                                height: '84px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '50%',
                                background: '#ffffff',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
                                border: `4px solid ${candidate.match_score >= 80 ? '#10b981' : candidate.match_score >= 50 ? '#f59e0b' : '#ef4444'}`
                              }}>
                                <span style={{
                                  fontSize: '1.2rem',
                                  fontWeight: 900,
                                  color: '#1e293b',
                                  letterSpacing: '-0.5px'
                                }}>
                                  {typeof candidate.match_score === 'number' && !Number.isInteger(candidate.match_score)
                                    ? candidate.match_score.toFixed(1)
                                    : candidate.match_score}<span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '2px' }}>%</span>
                                </span>
                              </div>
                              <div style={{
                                marginTop: '10px',
                                fontSize: '0.7rem',
                                fontWeight: '800',
                                color: '#64748b',
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                background: '#f8fafc',
                                padding: '4px 10px',
                                borderRadius: '20px',
                                border: '1px solid #e2e8f0'
                              }}>
                                Match
                              </div>
                            </div>
                          </OverlayTrigger>
                        </div>

                        <div className="candidate-footer-actions" style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '15px' }}>
                          <Dropdown>
                            <Dropdown.Toggle className="download-report-btn fit-report" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px 16px', minWidth: '180px' }}>
                              <LuDownload size={15} /> Get Fit Report
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item onClick={() => downloadReport(candidate, 'Fit', 'excel')}>Download Excel (CSV)</Dropdown.Item>
                              <Dropdown.Item onClick={() => downloadReport(candidate, 'Fit', 'json')}>Download JSON</Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>

                          <Dropdown>
                            <Dropdown.Toggle className="download-report-btn criteria-report" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px 16px', minWidth: '180px' }}>
                              <LuFileText size={15} /> Get Criteria Report
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                              <Dropdown.Item onClick={() => downloadReport(candidate, 'Criteria', 'excel')}>Download Excel (CSV)</Dropdown.Item>
                              <Dropdown.Item onClick={() => downloadReport(candidate, 'Criteria', 'json')}>Download JSON</Dropdown.Item>
                            </Dropdown.Menu>
                          </Dropdown>
                        </div>

                      </Card>



                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <ConfirmationModal
          show={showConfirmModal}
          onHide={() => setShowConfirmModal(false)}
          onConfirm={handleConfirmApplication}
          message="By clicking 'Confirm', you are agreeing to share your professional profile and resume with the recruiter. Are you sure you want to proceed?"
          title="Confirm Application"
        />
        <Footer />
        <TrackUserHistory
          type={sessionStorage.getItem("type")}
          id={sessionStorage.getItem("id")}
          pathname={location.pathname}
          event="view_job_details"
        />
      </div>
    </div>
  );
}
export default JobFullDetails;
