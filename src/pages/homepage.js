import Candidatenavbar from "../components/candidatenavbar";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, Card, Row, Col, Badge } from "react-bootstrap";
import {
  FiMapPin,
  FiMail,
  FiPhone,
  FiCalendar,
  FiUser,
  FiDollarSign
} from "react-icons/fi";
import { LuFileText, LuCircleCheck, LuClock, LuCircleX, LuBuilding2 } from "react-icons/lu";
import { FaVenusMars, FaChevronRight, FaCheckCircle, FaUserCircle, FaRupeeSign } from "react-icons/fa";
import Footer from "../components/footer";
import TrackUserHistory from "../components/trackuserhistory";
import ToastNotification from "../components/ToastNotification";
import "../Candidate.css";

function Homepage() {
  const location = useLocation();
  const navigate = useNavigate();

  const token = sessionStorage.getItem("authtoken");
  const role = sessionStorage.getItem("type") || "candidate";
  const userid = sessionStorage.getItem("id");

  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_jobs");
      return cached ? JSON.parse(cached) : [];
    } catch { return []; }
  });
  const [candidateDomains, setCandidateDomains] = useState([]);
  const [recruiterData, setRecruiterData] = useState([]);
  const [companyList, setCompanyList] = useState(() => {
    try {
      const cached = localStorage.getItem("cached_companies");
      return cached ? JSON.parse(cached) : [];
    } catch { return []; }
  });
  const [applications, setApplications] = useState({
    accepted: 0,
    rejected: 0,
    pending: 0,
  });
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [ifCandidateProfileResponse, setIfCandidateProfileResponse] = useState(false);
  const [ifGetAllJobsResponse, setIfGetAllJobsResponse] = useState(false);
  const [ifGetCompanyDetailsResponse, setIfGetCompanyDetailsResponse] = useState(false);
  const [appliedJobsCount, setAppliedJobsCount] = useState(0);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    if (!token) return;

    /* -------- PROFILE -------- */
    const fetchProfile = async () => {
      try {
        setLoadingProfile(true);
        const res = await fetch("http://127.0.0.1:8000/ritehyre/candidateprofile/", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + token,
          },
        });

        const data = await res.json();

        if (!data.errmsg) {
          setProfile(data);
        } else {
          setAlertMessage(data.errmsg || "Profile not found");
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
        setAlertMessage("Failed to load profile");
      } finally {
        setLoadingProfile(false);
      }
    }

    /* -------- JOBS (now domain-filtered) -------- */
    const fetchJobs = async () => {
      try {
        setLoadingJobs(true);
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/getalljobs/",
          {
            method: "POST",
            headers: {
              "Content-type": "application/json",
              Authorization: "Token " + sessionStorage.getItem("authtoken"),
            },
            body: JSON.stringify({ id: userid }),
          },
        );
        const data = await response.json();
        const allJobs = data?.all_jobs || [];
        const domains = data?.candidate_domains || [];
        const recruiters = data?.recruiter_data || [];

        setCandidateDomains(domains);
        setRecruiterData(recruiters);
        sessionStorage.setItem("allrecruiters", JSON.stringify(recruiters));

        // Prioritize domain-matched jobs first, then by match score
        const sortedJobs = [...allJobs].sort((a, b) => {
          if (a.domain_matched !== b.domain_matched) {
            return a.domain_matched ? -1 : 1;
          }
          return (b.match_score || 0) - (a.match_score || 0);
        });
        setJobs(sortedJobs);
        localStorage.setItem("cached_jobs", JSON.stringify(sortedJobs));
      } catch (err) {
        console.error("Jobs error:", err);
      } finally {
        setLoadingJobs(false);
      }
    };

    const fetchCompanies = async () => {
      try {
        setLoadingCompanies(true);
        const res = await fetch(
          "http://127.0.0.1:8000/ritehyre/getcompanydetails/",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const data = await res.json();
        console.log("Companies API:", data);
        const finalData = Array.isArray(data) ? data : [];
        setCompanyList(finalData);
        localStorage.setItem("cached_companies", JSON.stringify(finalData));
      } catch (err) {
        console.error("Companies error:", err);
        setCompanyList([]);
      } finally {
        setLoadingCompanies(false);
      }
    };

    /* -------- APPLICATIONS -------- */
    const fetchApplications = async () => {
      try {
        const res = await fetch(
          "http://127.0.0.1:8000/ritehyre/candidateoffercount/",
          {
            headers: { Authorization: "Token " + token },
          }
        );
        const data = await res.json();
        console.log(data);
        if (!data.errmsg) {
          setApplications({
            accepted: data.accepted || 0,
            rejected: data.rejected || 0,
            pending: data.pending || 0,
          });
          setAppliedJobsCount(data.total || 0);
        }
      } catch (err) {
        console.error("Applications error:", err);
      }
    };



    fetchProfile();
    fetchJobs();
    fetchCompanies();
    fetchApplications();
  }, [token, userid]);

  /* ================= COUNTS ================= */

  const accepted = applications.accepted;
  const pending = applications.pending;
  const rejected = applications.rejected;
  /* ================= NAVIGATION ================= */

  function JobFullDetails(data) {
    var jobDetails = JSON.stringify(data);
    sessionStorage.setItem("jobdetails", jobDetails);

    // Fallback if data is raw job rather than object
    const posted_by = data.posted_by || data.recruiter_name;

    for (var i = 0; i < recruiterData.length; i++) {
      if (posted_by === recruiterData[i]["recruiter_name"]) {
        sessionStorage.setItem(
          "allrecruiters",
          JSON.stringify(recruiterData[i]),
        );
      }
    }
    navigate(`/jobfulldetails/${data.job_id}`);
  }

  const goToCompanyDetails = (company) => {
    navigate(`/viewcompanydetails/${company.company_id || company._id}`, {
      state: { companydetails: company },
    });
  };

  /* ================= HELPER: get cached CCFR score ================= */
  const getCachedCCFR = (jobId) => {
    if (!jobId || !userid) return null;
    try {
      // Try both raw and normalized jobId
      const normalizedId = String(jobId).replace(/ /g, "-");
      const cached = localStorage.getItem(`fit_report_${jobId}_${userid}`) ||
        localStorage.getItem(`fit_report_${normalizedId}_${userid}`);

      if (!cached) return null;
      const data = JSON.parse(cached);

      // The CCFR Score can be in full_report or scores array
      const score = data?.full_report?.["CCFR Score"]?.score_percentage
        || data?.scores?.[0]?.["CCFR Total Score"]
        || data?.scores?.[0]?.ccfr_score
        || data?.match_score;

      if (score !== undefined && score !== null && !isNaN(Number(score))) {
        return Math.round(Number(score));
      }
      return null;
    } catch { return null; }
  };

  const isJobApplied = (jobId) => {
    if (!jobId || !userid) return false;
    const normalizedId = String(jobId).replace(/ /g, "-");
    return localStorage.getItem(`applied_${jobId}_${userid}`) === "true" ||
      localStorage.getItem(`applied_${normalizedId}_${userid}`) === "true";
  };

  /* ================= RENDER SKELETONS ================= */
  const renderJobSkeleton = (index) => (
    <div key={`skel-${index}`} className={`job-item-skeleton fade-in-up stagger-${index + 1}`}>
      <div className="skeleton-info-left">
        <div className="skeleton-loader skeleton-title"></div>
        <div className="skeleton-loader skeleton-subtitle"></div>
        <div className="skeleton-loader skeleton-meta"></div>
      </div>
      <div className="skeleton-action-right">
        <div className="skeleton-loader skeleton-badge"></div>
        <div className="skeleton-loader skeleton-button"></div>
      </div>
    </div>
  );

  const renderCompanySkeleton = (index) => (
    <div key={`comp-skel-${index}`} className={`company-item-premium fade-in-up stagger-${index + 1}`}>
      <div className="company-logo-placeholder skeleton-loader"></div>
      <div className="company-info-premium" style={{ width: '100%' }}>
        <div className="skeleton-loader" style={{ height: '18px', width: '60%', marginBottom: '8px' }}></div>
        <div className="skeleton-loader" style={{ height: '14px', width: '40%' }}></div>
      </div>
    </div>
  );

  const timeAgo = (dateStr) => {
    if (!dateStr) return "Recently";
    // Handle MongoDB $date objects
    let raw = dateStr;
    if (typeof raw === 'object' && raw.$date) raw = raw.$date;
    const date = new Date(raw);
    if (isNaN(date.getTime())) return String(dateStr);
    const now = new Date();
    const diffMs = now - date;
    if (diffMs < 0) return "Just now";
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffWeeks < 5) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
    return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
  };

  /* ================= HELPER: render a job item ================= */
  const renderJobItem = (job, showBadge = false, index = 0) => {
    const jobId = job.job_id || job._id;
    const applied = isJobApplied(jobId);
    const ccfrScore = (job.ccfr_score !== undefined && job.ccfr_score !== null) ? job.ccfr_score : getCachedCCFR(jobId);
    const genderPref = job.gender_preference || job.gender || job.genderpreference || job.gender_specified;
    const genderLower = genderPref ? String(genderPref).toLowerCase().trim() : "";
    const showGender = genderPref && !["", "any", "not specified", "n/a", "open to all", "all", "both"].includes(genderLower);

    return (
      <div
        key={job._id || job.job_id}
        className={`job-item-premium fade-in-up stagger-${(index % 5) + 1}`}
        onClick={() => JobFullDetails(job)}
        style={applied ? { borderLeft: '4px solid #10b981' } : {}}
      >
        <div className="job-info-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h6 className="job-designation-premium" style={{ margin: 0 }}>{job.job_title || job.job_designation || job.jobdesignation || job.jobtitle || "Untitled Job"}</h6>
            {applied && (
              <span style={{
                background: '#f0fdf4',
                color: '#15803d',
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '50px',
                border: '1px solid #bbf7d0',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>✓ APPLIED</span>
            )}
          </div>
          <p className="job-company-premium">
            <LuBuilding2 style={{ marginRight: '8px' }} /> {job.company_name || "Company not specified"}
          </p>
          <div className="job-meta-premium">
            <span className="meta-item" title="Salary Range">
              <FaRupeeSign style={{ fontSize: '0.8rem' }} /> {job.ctc || job.salary || "3-8 Lacs PA"}
            </span>
            <span className="meta-item-divider">|</span>
            <span className="meta-item" title="Location">
              <FiMapPin /> {job.location || job.workmode || "Remote"}
            </span>
          </div>

          <div className="job-description-snippet">
            <LuFileText style={{ marginTop: '4px', flexShrink: 0 }} />
            <span className="snippet-text">
              {job.abouttherole || "Details not specified for this role..."}
            </span>
          </div>

          {(job.matching_domains?.length > 0) && (
            <div className="job-matching-domains d-flex flex-wrap gap-1">
              {job.matching_domains?.map((d, idx) => (
                <Badge key={`dom-${idx}`} className="match-pill domain-pill">
                  {d}
                </Badge>
              ))}
            </div>
          )}

          <div className="job-posted-info mt-2 text-muted d-flex flex-wrap gap-3 align-items-center" style={{ fontSize: '0.8rem' }}>
            <span><LuClock style={{ marginBottom: '2px', marginRight: '4px' }} /> {timeAgo(job.created_at || job.posted_date || job.posted_on)}</span>
            {showGender && (
              <Badge bg="info" className="gender-badge" style={{ backgroundColor: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd', padding: '5px 10px', borderRadius: '20px', fontWeight: 600 }}>
                <FaUserCircle style={{ marginBottom: '2px', marginRight: '4px' }} />
                {genderPref} Only
              </Badge>
            )}
          </div>
        </div>
        <div className="job-action-right">
          {ccfrScore !== null && (
            <div style={{
              background: 'linear-gradient(135deg, #051938 0%, #19183B 100%)',
              color: '#fff',
              padding: '6px 14px',
              borderRadius: '10px',
              fontSize: '0.8rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <span style={{ color: '#60a5fa', fontSize: '0.9rem', fontWeight: 'bold' }}>✦</span>
              CCFR {ccfrScore}%
            </div>
          )}
          <button className="apply-btn-premium">View →</button>
        </div>
      </div>
    );
  };

  /* ================= CALCULATE PROFILE STRENGTH ================= */
  const calculateProfileStrength = () => {
    if (!profile) return 0;
    const fields = ['name', 'email', 'phone_no', 'age', 'gender', 'city', 'profile_pic'];
    const filledFields = fields.filter(field => {
      const val = profile[field];
      return val && val !== "" && val !== "0" && val !== "N/A";
    });
    return Math.round((filledFields.length / fields.length) * 100);
  };

  const strengthPercentage = calculateProfileStrength();
  const circleOffset = 339.29 * (1 - (strengthPercentage / 100));

  /* ================= UI ================= */

  return (
    <>
      <Candidatenavbar />

      <ToastNotification
        show={ifCandidateProfileResponse || ifGetAllJobsResponse || ifGetCompanyDetailsResponse}
        onClose={() => {
          setIfCandidateProfileResponse(false);
          setIfGetAllJobsResponse(false);
          setIfGetCompanyDetailsResponse(false);
          setVariant("");
          setAlertMessage("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="candidate-homepage-div">
        {/* Full-width Welcome Banner */}
        <div className="welcome-banner-premium">
          <h2 className="welcome-text-premium">
            Welcome, {profile?.name || "Candidate"}
          </h2>
        </div>

        {/* Main Content Layout */}
        <Row className="g-4">
          {/* Left Column: Candidate Profile */}
          <Col md={4} lg={3}>
            <Card className="candidate-homepage-card profile-sidebar-card shadow-sm">
              <Card.Body>
                <div className="sidebar-header">
                  <div className="profile-strength-container">
                    <svg className="circular-progress-svg" viewBox="0 0 120 120">
                      <circle className="progress-ring-bg" cx="60" cy="60" r="54" />
                      <circle
                        className="progress-ring-fill"
                        cx="60" cy="60" r="54"
                        strokeDasharray="339.29"
                        strokeDashoffset={circleOffset}
                      />
                    </svg>
                    <div className="profile-icon-circle">
                      {profile?.profile_pic ? (
                        <img src={profile.profile_pic} alt="Profile" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                      ) : (
                        profile?.name?.charAt(0) || "C"
                      )}
                    </div>
                    <div className="strength-percentage-label">
                      {strengthPercentage}%
                    </div>
                  </div>
                </div>

                {profile ? (
                  <>
                    <h4 className="candidate-homepage-card-title text-center mb-0 mt-2">{profile.name}</h4>


                    <div className="profile-details-list-vertical d-flex flex-column gap-3 mt-4 px-2">
                      {/* Location */}
                      <div className="detail-item-simple">
                        <FiMapPin className="detail-icon-simple" />
                        <span className="detail-text-simple">{profile.city || "Bengaluru"}</span>
                      </div>

                      {/* Age */}
                      <div className="detail-item-simple">
                        <FiCalendar className="detail-icon-simple" />
                        <span className="detail-text-simple">{profile.age || "28th May 2004"}</span>
                      </div>

                      {/* Email */}
                      <div className="detail-item-simple">
                        <FiMail className="detail-icon-simple" />
                        <span className="detail-text-simple text-truncate" title={profile.email} style={{ maxWidth: '170px' }}>
                          {profile.email || "pallavigurkip@gmail.com"}
                        </span>
                        {/* <span className="verify-link-premium ms-auto">Verify</span> */}
                      </div>

                      {/* Phone */}
                      <div className="detail-item-simple">
                        <FiPhone className="detail-icon-simple" />
                        <span className="detail-text-simple">{profile.phone_no || "9353765271"}</span>
                        {/* <span className="verify-link-premium ms-auto">Verify</span> */}
                      </div>

                      {/* Gender */}
                      <div className="detail-item-simple">
                        <FaVenusMars className="detail-icon-simple" />
                        <span className="detail-text-simple">{profile.gender || "Female"}</span>
                      </div>
                    </div>

                    <hr className="sidebar-divider" />



                    {/* <button className="edit-profile-btn" onClick={() => navigate("/candidateprofile")}>
                      📝 Edit Profile
                    </button> */}
                  </>
                ) : loadingProfile ? (
                  <div className="text-center py-5">
                    <div className="profile-strength-container mb-3">
                      <div className="skeleton-loader" style={{ width: '100px', height: '100px', borderRadius: '50%' }}></div>
                    </div>
                    <div className="skeleton-loader mx-auto mb-3" style={{ height: '24px', width: '70%' }}></div>
                    <div className="d-flex flex-column gap-3 px-2">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="skeleton-loader" style={{ height: '20px', width: '100%' }}></div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <p className="text-muted small">No profile data found.</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* Right Column: Status, Jobs, and Companies */}
          <Col md={8} lg={9}>
            <div className="dashboard-main-content">

              {/* Section 1: My Application Status */}
              <div className="dashboard-section mb-5">
                <h4 className="section-heading-premium">My Application Status</h4>
                <Row className="g-3">
                  <Col sm={6} lg={3}>
                    <div
                      className="stat-card-premium stat-total fade-in-up stagger-1"
                      onClick={() => navigate('/appliedjobs', { state: { filter: 'total' } })}
                      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                    >
                      <div className="stat-icon-wrap"><LuFileText /></div>
                      <div className="stat-content">
                        <span className="stat-label"><b>Total Applications</b></span>
                        <h3 className="stat-number">{appliedJobsCount}</h3>
                        <span className="stat-subtext">applications</span>
                      </div>
                    </div>
                  </Col>
                  <Col sm={6} lg={3}>
                    <div
                      className="stat-card-premium stat-accepted fade-in-up stagger-2"
                      onClick={() => navigate('/appliedjobs', { state: { filter: 'accepted' } })}
                      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                    >
                      <div className="stat-icon-wrap"><LuCircleCheck /></div>
                      <div className="stat-content">
                        <span className="stat-label"><b>Accepted</b></span>
                        <h3 className="stat-number">{accepted}</h3>
                        <span className="stat-subtext">applications</span>
                      </div>
                    </div>
                  </Col>
                  <Col sm={6} lg={3}>
                    <div
                      className="stat-card-premium stat-pending fade-in-up stagger-3"
                      onClick={() => navigate('/appliedjobs', { state: { filter: 'pending' } })}
                      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                    >
                      <div className="stat-icon-wrap"><LuClock /></div>
                      <div className="stat-content">
                        <span className="stat-label"><b>Pending</b></span>
                        <h3 className="stat-number">{pending}</h3>
                        <span className="stat-subtext">applications</span>
                      </div>
                    </div>
                  </Col>
                  <Col sm={6} lg={3}>
                    <div
                      className="stat-card-premium stat-rejected fade-in-up stagger-4"
                      onClick={() => navigate('/appliedjobs', { state: { filter: 'rejected' } })}
                      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                    >
                      <div className="stat-icon-wrap"><LuCircleX /></div>
                      <div className="stat-content">
                        <span className="stat-label"><b>Rejected</b></span>
                        <h3 className="stat-number">{rejected}</h3>
                        <span className="stat-subtext">applications</span>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* Section 2: Job Available */}
              <div className="dashboard-section mb-5">
                <div className="mb-3">
                  <h4 className="section-heading-premium mb-1">
                    Suggested Jobs Based On Your Profile
                  </h4>

                </div>
                <Card className="content-list-card">
                  <Card.Body>
                    <div className="job-scroll-box-premium">
                      {loadingJobs && jobs.length === 0 ? (
                        [0, 1, 2, 3].map(i => renderJobSkeleton(i))
                      ) : jobs.length === 0 ? (
                        <div className="empty-state">
                          <p>No jobs available matching your profile at the moment.</p>
                        </div>
                      ) : (
                        <>
                          {jobs.map((job, idx) => renderJobItem(job, candidateDomains.length > 0, idx))}
                          {loadingJobs && (
                            <div className="text-center py-3">
                              <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                              <span className="text-muted small">Updating jobs...</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </div>

              {/* Section 3: Companies */}
              <div className="dashboard-section">
                <h4 className="section-heading-premium mb-3">Companies</h4>
                <Card className="content-list-card">
                  <Card.Body>
                    <div className="job-scroll-box-premium">
                      {loadingCompanies && companyList.length === 0 ? (
                        [0, 1, 2].map(i => renderCompanySkeleton(i))
                      ) : companyList.length === 0 ? (
                        <div className="empty-state">
                          <p>No companies available in the network yet.</p>
                        </div>
                      ) : (
                        <>
                          {companyList.map((company, idx) => (
                            <div
                              key={company.company_id}
                              className={`company-item-premium fade-in-up stagger-${(idx % 5) + 1}`}
                              onClick={() => goToCompanyDetails(company)}
                            >
                              <div className="company-logo-placeholder">
                                {company.company_name?.charAt(0)}
                              </div>
                              <div className="company-info-premium">
                                <h6>{company.company_name}</h6>
                                <p><i className="bi bi-geo-alt"></i> {company.city || "Location not specified"}</p>
                              </div>
                              <div className="view-link">View Details →</div>
                            </div>
                          ))}
                          {loadingCompanies && (
                            <div className="text-center py-3">
                              <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                              <span className="text-muted small">Updating companies...</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </div>

            </div>
          </Col>
        </Row>
      </div>

      <Footer />

      {token && (
        <TrackUserHistory
          type={role}
          pathname={location.pathname}
          event="PAGE_VIEW"
        />
      )}
    </>
  );
}

export default Homepage;
