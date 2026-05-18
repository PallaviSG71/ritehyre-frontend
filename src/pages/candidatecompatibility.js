import { useState, useEffect } from "react";
import { Card, Button, Container, Spinner, Table, OverlayTrigger, Tooltip } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import Candidatenavbar from "../components/candidatenavbar";
import Companynavbar from "../components/companynavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Footer from "../components/footer";
import ToastNotification from "../components/ToastNotification";
import { LuSparkles } from 'react-icons/lu';

const DARK_BLUE = "#002366";
const OFF_WHITE = "#f8f9fa";
const SECTION_DESCRIPTIONS = {
  "CCFR Score": "Comprehensive Candidate Fit Rating based on AI analysis of multiple parameters.",
  Overall_Score: "Total compatibility percentage between the candidate and job requirements.",
  technical_skills: "Match between candidate's technical expertise and the required skills.",
  soft_skills: "Evaluation of candidate's behavioral traits and interpersonal skills.",
  Work_Experience: "Relevance of previous roles and achievements to the job responsibilities.",
  Education_history: "Assessment of academic qualifications and educational background.",
  Projects: "Review of practical projects and their technical relevance.",
  summary: "Brief overview of the candidate's overall alignment with the position.",
  fit_score: "Match score of the candidate with all the sections of JD (about the role, roles and responsibilities, required experience, must have skills, good to have skills, qualifications)",
  experience_relevence_index: "Match score calculated by comparing the roles and responsibilities in the JD and the candidate's work experience",
  role_score: "Match score calculated by comparing 'about the role' and 'key responsibilities' section of the JD with candidate's current work responsibilities",
  qualifications_and_experience_scores: "Match score calculated by comparing the must have skills mentioned in the JD with candidate's skills (technical and not soft skills) mentioned in the resume.",
  domain_fit_score: "Match score calculated by comparing domain preferences mentioned in the JD with the candidate's domain experience",
  soft_score: "Match score calculated by comparing any soft skills mentioned in the JD with candidate's soft skills",
  candidate_eligibility_reasons: "Detailed insights and specific justifications regarding the candidate's qualification for the role."
};



const safeParse = (value) => {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

const renderValue = (value) => {
  if (value === null || value === undefined) return <span>N/A</span>;

  if (typeof value === "string" || typeof value === "number") {
    return <p style={{ margin: "5px 0" }}>{value}</p>;
  }

  if (Array.isArray(value)) {
    return (
      <ul style={{ margin: "5px 0", paddingLeft: "20px" }}>
        {value.map((v, i) => (
          <li key={i}>{renderValue(v)}</li>
        ))}
      </ul>
    );
  }

  if (typeof value === "object") {
    return (
      <div style={{ marginLeft: "10px" }}>
        {Object.entries(value).map(([k, v]) => (
          <div key={k} style={{ marginBottom: "5px" }}>
            <strong style={{ color: DARK_BLUE }}>
              {k.replace(/_/g, " ")}:
            </strong>
            {renderValue(v)}
          </div>
        ))}
      </div>
    );
  }

  return null;
};

const prettyName = (key) => {
  if (key.toLowerCase().includes("ccfr")) return "CCFR Total Score";
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
};


/* ─── Role-based key filtering ─── */
const isHiddenKey = (key, userType) => {
  if (userType === "candidate") {
    // Candidates see "tips to improve" (what's lacking), hide recruiter-facing data
    return key.startsWith("pointers_that_affect") || key === "candidate_eligibility_reasons";
  } else {
    // Recruiters/Companies see "pointers that affect" (why candidate is a good match), hide candidate self-improvement tips
    return key.startsWith("tips_to_improve") || key.startsWith("fit_score_reasons_for_not_100");
  }
};

const isHiddenSection = (sectionKey, userType) => {
  if (userType === "candidate" && sectionKey === "candidate_eligibility_reasons") return true;
  return false;
};

function CandidateCompatibility() {
  const location = useLocation();
  const [ifCompatibilityData, setIfCompatibilityData] = useState(!!location.state?.report);
  const [report, setReport] = useState(location.state?.report || {});
  const [alertmsg, setAlertmsg] = useState("");
  const [variant, setVariant] = useState("");
  const [viewMode, setViewMode] = useState(location.state?.viewMode || null);
  const [openSections, setOpenSections] = useState({});
  const [selectedSection, setSelectedSection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Analyzing Resume...");

  const loadingMessages = [
    "Analyzing Resume...",
    "Scanning Job Requirements...",
    "Comparing Skills & Experience...",
    "Calculating Compatibility Scores...",
    "Finalizing AI Report...",
  ];

  useEffect(() => {
    if (location.state?.report) {
      setReport(location.state.report);
      setIfCompatibilityData(true);
      if (location.state.viewMode) {
        setViewMode(location.state.viewMode);
      }

      // Defaultly show CCFR Score in Full Report if available
      if (location.state.report?.full_report) {
        const sections = Object.keys(location.state.report.full_report);
        const ccfrKey = sections.find(s => s.toLowerCase().includes("ccfr"));
        if (ccfrKey) {
          setSelectedSection(ccfrKey);
        } else if (sections.length > 0) {
          setSelectedSection(sections[0]);
        }
      }
    }
  }, [location.state]);

  useEffect(() => {
    let interval;
    if (loading) {
      let index = 0;
      interval = setInterval(() => {
        index = (index + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[index]);
      }, 2000);
    } else {
      setLoadingMessage(loadingMessages[0]);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const toggleSection = (label) =>
    setOpenSections((prev) => ({ ...prev, [label]: !prev[label] }));

  const getCompatibilityScores = async () => {
    setLoading(true);
    setAlertmsg("");

    const role = sessionStorage.getItem("role");
    const token = sessionStorage.getItem("authtoken");

    let candidateId = null;
    let jobDetails = null;



    if (role === "candidate") {
      candidateId = sessionStorage.getItem("id");
      jobDetails = safeParse(sessionStorage.getItem("jobdetails"));
    }
    else if (role === "recruiter") {
      candidateId = sessionStorage.getItem("selectedCandidateId");
      jobDetails = safeParse(sessionStorage.getItem("selectedJobDetails"));
    }
    else {
      setAlertmsg("Unauthorized access.");
      setLoading(false);
      return;
    }

    /* -------- Validation -------- */

    if (!candidateId) {
      setAlertmsg("Candidate ID missing.");
      setLoading(false);
      return;
    }

    if (!jobDetails || Object.keys(jobDetails).length === 0) {
      setAlertmsg("Job details missing.");
      setLoading(false);
      return;
    }

    if (!token) {
      setAlertmsg("Authentication token missing. Please login again.");
      setLoading(false);
      return;
    }



    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/checkcompatibility/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            id: candidateId,
            job_details: jobDetails,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.errmsg || data?.alertmsg || data?.msg || "Failed to fetch report");
      }

      setReport(data);
      setIfCompatibilityData(true);
      setViewMode("fullReport");


      if (data?.full_report) {
        const sections = Object.keys(data.full_report);
        if (sections.includes("CCFR Score")) {
          setSelectedSection("CCFR Score");
        } else if (sections.length > 0) {
          setSelectedSection(sections[0]);
        }
      }
      console.log("Compatibility Report Data Loaded:", data);
    } catch (error) {
      console.error("Compatibility Score Fetch Error:", error);
      setAlertmsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  const role = sessionStorage.getItem("role");

  return (
    <div
      style={{
        backgroundColor: OFF_WHITE,
        minHeight: "100vh",
        paddingBottom: "50px",
      }}
    >
      {sessionStorage.getItem('type') === "company" ? (
        sessionStorage.getItem('companyusertype') === 'member' ? (
          <CompanyMemberNavbar />
        ) : (
          <Companynavbar />
        )
      ) : sessionStorage.getItem('type') === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? (
          <RecruiterMemberNavbar />
        ) : (
          <Recruiternavbar />
        )
      ) : (
        <Candidatenavbar />
      )}
      <ToastNotification
        show={alertmsg !== ""}
        onClose={() => {
          setAlertmsg("");
          setVariant("");
        }}
        message={alertmsg}
        variant={variant}
      />
      <Container className="mt-4">
        <h1
          style={{
            textAlign: "center",
            color: DARK_BLUE,
            fontWeight: "800",
          }}
        >
          Candidate Fit Report
        </h1>
        <p className="text-muted" style={{ textAlign: 'center', fontSize: '0.9rem', maxWidth: '600px', margin: '0 auto 10px' }}>
          Our AI compares your resume against the job description to give you a detailed compatibility breakdown.
        </p>

        {alertmsg && (
          <Card
            className="p-3 mt-3"
            style={{
              borderRadius: "15px",
              borderLeft: "5px solid #ffc107",
            }}
          >
            {alertmsg}
          </Card>
        )}

        {!ifCompatibilityData ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "60vh",
            }}
          >
            {loading ? (
              <div className="premium-loader-container" style={{ textAlign: "center" }}>
                <style>
                  {`
                    @keyframes pulseAI {
                      0% { transform: scale(1); opacity: 0.8; color: ${DARK_BLUE}; text-shadow: 0 0 0px rgba(0,35,102,0); }
                      50% { transform: scale(1.1); opacity: 1; color: #0044cc; text-shadow: 0 0 20px rgba(0,68,204,0.4); }
                      100% { transform: scale(1); opacity: 0.8; color: ${DARK_BLUE}; text-shadow: 0 0 0px rgba(0,35,102,0); }
                    }
                    @keyframes scanLine {
                      0% { top: 0%; opacity: 0; }
                      50% { opacity: 1; }
                      100% { top: 100%; opacity: 0; }
                    }
                    .ai-icon-pulse {
                      font-size: 80px;
                      animation: pulseAI 2s infinite ease-in-out;
                      margin-bottom: 30px;
                    }
                    .scan-box {
                      position: relative;
                      width: 300px;
                      height: 180px;
                      background: #fff;
                      border-radius: 12px;
                      border: 2px solid #e0e6ed;
                      margin: 0 auto 30px;
                      overflow: hidden;
                      display: flex;
                      flex-direction: column;
                      justify-content: space-around;
                      padding: 20px;
                      box-shadow: 0 10px 25px rgba(0,0,0,0.05);
                    }
                    .scan-line {
                      position: absolute;
                      left: 0;
                      width: 100%;
                      height: 4px;
                      background: linear-gradient(to right, transparent, ${DARK_BLUE}, transparent);
                      animation: scanLine 2.5s infinite linear;
                      z-index: 10;
                    }
                    .skeleton-line {
                      height: 12px;
                      background: #f0f2f5;
                      border-radius: 6px;
                      width: 100%;
                    }
                    .loading-text-main {
                      font-size: 1.25rem;
                      font-weight: 700;
                      color: ${DARK_BLUE};
                      margin-top: 10px;
                      letter-spacing: 0.5px;
                    }
                  `}
                </style>
                <div className="ai-icon-pulse">
                  <LuSparkles size={22} className="me-2" />
                </div>
                <div className="scan-box">
                  <div className="scan-line"></div>
                  <div className="skeleton-line" style={{ width: "80%" }}></div>
                  <div className="skeleton-line" style={{ width: "60%" }}></div>
                  <div className="skeleton-line" style={{ width: "90%" }}></div>
                  <div className="skeleton-line" style={{ width: "70%" }}></div>
                </div>
                <div className="loading-text-main">
                  {loadingMessage}
                </div>
                <p className="text-muted mt-2" style={{ fontSize: "0.9rem" }}>
                  Our AI is generating a detailed compatibility assessment...
                </p>
              </div>
            ) : (
              <Button
                className="ai-action-btn btn-ai-hover"
                style={{
                  width: "250px",
                  padding: "12px 24px",
                  fontSize: "1.1rem",
                  borderRadius: "30px",
                  boxShadow: "0 4px 15px rgba(0, 35, 102, 0.2)",
                  transition: "all 0.3s ease",
                }}
                onClick={getCompatibilityScores}
              >
                <LuSparkles size={22} className="me-2" />
                Generate AI Fit Report
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="text-center mb-4">
              <Button
                style={{
                  marginRight: "10px",
                  backgroundColor:
                    viewMode === "scores" ? DARK_BLUE : "#6c757d",
                  border: "none",
                }}
                onClick={() => setViewMode("scores")}
              >
                View Scores
              </Button>

              <Button
                style={{
                  backgroundColor:
                    viewMode === "fullReport" ? DARK_BLUE : "#6c757d",
                  border: "none",
                }}
                onClick={() => setViewMode("fullReport")}
              >
                View Full Report
              </Button>
            </div>

            {viewMode === "scores" &&
              report?.scores &&
              report.scores.length > 0 && (
                <Card
                  className="shadow-lg border-0 mt-4"
                  style={{
                    borderRadius: "15px",
                    padding: "25px",
                    maxWidth: "850px",
                    margin: "20px auto",
                  }}
                >
                  <h4 style={{ color: DARK_BLUE, marginBottom: "20px" }}>
                    Compatibility Scores
                  </h4>

                  {(() => {
                    const scoreData = report.scores[0];
                    const sortedKeys = Object.keys(scoreData).sort((a, b) => {
                      const aLower = a.toLowerCase();
                      const bLower = b.toLowerCase();
                      const isACCFR = aLower.includes('ccfr');
                      const isBCCFR = bLower.includes('ccfr');
                      if (isACCFR && !isBCCFR) return -1;
                      if (!isACCFR && isBCCFR) return 1;
                      return 0;
                    });

                    return sortedKeys.map((key) => {
                      const value = scoreData[key];
                      const isCCFR = key.toLowerCase().includes('ccfr');

                      return (
                        <div
                          key={key}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "12px 20px",
                            backgroundColor: isCCFR ? "#eff6ff" : "#fcfdfe",
                            borderRadius: "10px",
                            marginBottom: "12px",
                            fontWeight: isCCFR ? "700" : "600",
                            border: `1px solid ${isCCFR ? DARK_BLUE : "#e2e8f0"}`,
                            boxShadow: isCCFR ? "0 4px 12px rgba(0, 35, 102, 0.08)" : "0 2px 4px rgba(0,0,0,0.02)",
                            transition: "all 0.2s ease"
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {isCCFR && <LuSparkles style={{ color: DARK_BLUE, fontSize: '1.1rem' }} />}
                            <span style={{ color: isCCFR ? DARK_BLUE : "#475569" }}>{prettyName(key)}</span>
                          </div>
                          <span style={{ color: isCCFR ? DARK_BLUE : "#1e293b", fontSize: "1.1rem" }}>{value}%</span>
                        </div>
                      );
                    });
                  })()}
                </Card>
              )}

            {viewMode === "fullReport" &&
              report?.full_report && (
                <Card
                  className="shadow-lg border-0 mt-4"
                  style={{
                    borderRadius: "15px",
                    padding: "25px",
                    maxWidth: "1100px",
                    margin: "20px auto",
                  }}
                >
                  <h4
                    style={{
                      color: DARK_BLUE,
                      fontWeight: "700",
                      marginBottom: "25px",
                      textAlign: "center",
                    }}
                  >
                    Candidate Fit Report
                  </h4>

                  <div className="row">
                    <div className="col-md-4">
                      {Object.keys(report.full_report)
                        .filter((section) => !isHiddenSection(section, sessionStorage.getItem('type')))
                        .sort((a, b) => {
                          const isACCFR = a.toLowerCase().includes('ccfr');
                          const isBCCFR = b.toLowerCase().includes('ccfr');
                          if (isACCFR && !isBCCFR) return -1;
                          if (!isACCFR && isBCCFR) return 1;
                          return 0;
                        })
                        .map((section) => {
                          return (
                            <div
                              key={section}
                              onClick={() => setSelectedSection(section)}
                              style={{
                                padding: "12px 15px",
                                marginBottom: "8px",
                                cursor: "pointer",
                                borderRadius: "10px",
                                fontWeight: "600",
                                backgroundColor:
                                  selectedSection === section
                                    ? "#e9f2ff"
                                    : "#f8f9fa",
                                color: DARK_BLUE,
                                border:
                                  selectedSection === section
                                    ? `2px solid ${DARK_BLUE}`
                                    : "1px solid #dee2e6",
                                transition: "all 0.2s ease",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center"
                              }}
                            >
                              <span>{prettyName(section)}</span>
                            </div>
                          );
                        })}
                    </div>


                    <div className="col-md-8">
                      <div
                        style={{
                          minHeight: "400px",
                          padding: "20px",
                          borderRadius: "15px",
                          border: "1px solid #e0e6ed",
                          backgroundColor: "#ffffff",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                        }}
                      >
                        {selectedSection ? (
                          (() => {
                            let details = report.full_report[selectedSection];

                            if (!details && report.scores?.[0]?.[selectedSection]) {
                              details = {
                                score_percentage: report.scores[0][selectedSection],
                              };
                            }

                            if (!details) return <div className="text-muted text-center mt-5">No details available for this section.</div>;

                            return (
                              <>
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "20px",
                                    borderBottom: `3px solid ${DARK_BLUE}`,
                                    paddingBottom: "10px",
                                  }}
                                >
                                  <OverlayTrigger
                                    placement="bottom"
                                    overlay={
                                      <Tooltip
                                        id={`tooltip-header-${selectedSection}`}
                                        style={{ maxWidth: '400px' }}
                                      >
                                        <div style={{ textAlign: 'left', padding: '2px 5px', fontSize: '13px' }}>
                                          {SECTION_DESCRIPTIONS[selectedSection] || `Detailed analysis of ${selectedSection.replace(/_/g, " ")}.`}
                                        </div>
                                      </Tooltip>
                                    }
                                  >
                                    <h5
                                      style={{
                                        color: DARK_BLUE,
                                        fontWeight: "800",
                                        textTransform: "uppercase",
                                        letterSpacing: "1px",
                                        margin: 0,
                                        cursor: 'help'
                                      }}
                                    >
                                      {selectedSection.replace(/_/g, " ")}
                                    </h5>
                                  </OverlayTrigger>
                                  {details.score_percentage !== undefined && (
                                    <span
                                      style={{
                                        backgroundColor: DARK_BLUE,
                                        color: "white",
                                        padding: "4px 12px",
                                        borderRadius: "20px",
                                        fontSize: "0.9rem",
                                        fontWeight: "bold",
                                      }}
                                    >
                                      Score: {details.score_percentage}%
                                    </span>
                                  )}
                                </div>

                                {selectedSection.toLowerCase().includes("ccfr") ? (
                                  <div className="text-center py-4">
                                    <div style={{
                                      display: "inline-block",
                                      padding: "25px 50px",
                                      backgroundColor: "#eff6ff",
                                      borderRadius: "18px",
                                      border: `2px solid ${DARK_BLUE}`,
                                      boxShadow: "0 8px 25px rgba(0, 35, 102, 0.08)",
                                      transition: "transform 0.3s ease"
                                    }} className="ccfr-hero-card">
                                      <h1 style={{ color: DARK_BLUE, fontWeight: "800", fontSize: "3rem", margin: 0, lineHeight: 1 }}>
                                        {details.score_percentage}%
                                      </h1>
                                      <p style={{
                                        color: DARK_BLUE,
                                        fontWeight: "700",
                                        fontSize: "0.95rem",
                                        marginTop: "10px",
                                        textTransform: "uppercase",
                                        letterSpacing: "1.5px",
                                        marginBottom: 0
                                      }}>
                                        Total Compatibility
                                      </p>
                                    </div>
                                    <div style={{ maxWidth: "550px", margin: "25px auto 0" }}>
                                      <p className="text-muted" style={{ fontSize: "1rem", lineHeight: "1.5" }}>
                                        {SECTION_DESCRIPTIONS["CCFR Score"] || "Comprehensive Candidate Fit Rating based on AI analysis of multiple parameters."}
                                      </p>
                                    </div>
                                  </div>
                                ) : (
                                  <Table hover responsive borderless style={{ fontSize: "0.95rem" }}>
                                    <thead style={{ backgroundColor: "#f8f9fa" }}>
                                      <tr>
                                        <th style={{ width: "35%", color: "#6c757d", fontWeight: "600", padding: "12px", textAlign: "left" }}>Parameter</th>
                                        <th style={{ color: "#2d3436", fontWeight: "600", padding: "12px", textAlign: "left" }}>Analysis & Details</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {Array.isArray(details) ? (
                                        details.map((item, i) => (
                                          <tr key={i} style={{ borderBottom: "1px solid #f1f3f5" }}>
                                            <td colSpan={2} style={{ color: "#4a4a4a", lineHeight: "1.6", padding: "15px 12px", textAlign: "left" }}>
                                              <div style={{ display: "flex", gap: "10px" }}>
                                                <span style={{ color: DARK_BLUE, fontWeight: "bold" }}>•</span>
                                                <span>{item}</span>
                                              </div>
                                            </td>
                                          </tr>
                                        ))
                                      ) : (
                                        Object.entries(details).filter(([key]) => !isHiddenKey(key, sessionStorage.getItem('type'))).map(([key, value]) => {
                                          if (key === "score_percentage") return null;
                                          return (
                                            <tr key={key} style={{ borderBottom: "1px solid #f1f3f5" }}>
                                              <td
                                                style={{
                                                  fontWeight: "600",
                                                  color: DARK_BLUE,
                                                  textTransform: "capitalize",
                                                  verticalAlign: "top",
                                                  padding: "15px 12px",
                                                  textAlign: "left"
                                                }}
                                              >
                                                {key.replace(/_/g, " ")}
                                              </td>
                                              <td style={{ color: "#4a4a4a", lineHeight: "1.6", padding: "15px 12px", textAlign: "left" }}>
                                                {Array.isArray(value) ? (
                                                  <ul style={{ paddingLeft: "1.2rem", margin: 0 }}>
                                                    {value.map((item, i) => (
                                                      <li key={i} style={{ marginBottom: "5px" }}>{item}</li>
                                                    ))}
                                                  </ul>
                                                ) : typeof value === "object" ? (
                                                  <pre
                                                    style={{
                                                      backgroundColor: "#f8f9fa",
                                                      padding: "10px",
                                                      borderRadius: "5px",
                                                      fontSize: "0.85rem",
                                                      margin: 0,
                                                    }}
                                                  >
                                                    {JSON.stringify(value, null, 2)}
                                                  </pre>
                                                ) : (
                                                  <span>{value}</span>
                                                )}
                                              </td>
                                            </tr>
                                          );
                                        })
                                      )}
                                    </tbody>
                                  </Table>
                                )}
                              </>
                            );
                          })()
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "center",
                              alignItems: "center",
                              height: "100%",
                              color: "#6c757d",
                            }}
                          >
                            <LuSparkles size={22} className="me-2" />
                            <p style={{ fontWeight: "500" }}>Select a category from the left to view detailed analysis</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              )}
            <div className="text-center mt-4">
              <Link
                to={
                  role === "recruiter"
                    ? "/recruiterapplicants"
                    : "/jobfulldetails"
                }
                className="btn"
                style={{
                  backgroundColor: DARK_BLUE,
                  color: "white",
                  border: "none",
                  width: "220px",
                  fontWeight: "bold",
                }}
              >
                Go Back
              </Link>
            </div>
          </>
        )}
      </Container>
      <Footer />
    </div>
  );
}

export default CandidateCompatibility;
