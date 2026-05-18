import Candidatenavbar from '../components/candidatenavbar';
import Recruiternavbar from '../components/recruiternavbar';
import Companynavbar from '../components/companynavbar';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import { useState, useEffect } from 'react';
import Footer from '../components/footer';
import TrackUserHistory from '../components/trackuserhistory';
import ToastNotification from "../components/ToastNotification";
import './viewcompanydetails.css';

import { FiGlobe, FiMail, FiMapPin, FiBriefcase, FiArrowRight, FiClock, FiDollarSign, FiInfo } from 'react-icons/fi';

function ViewCompanyDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  const [companyDetails, setCompanyDetails] = useState(location.state?.companydetails || null);
  const [jobdetails, setJobDetails] = useState([]);
  const [recruiterData, setRecruiterData] = useState([]);
  const [exceptionMessage, setExceptionMessage] = useState('');
  const [variant, setVariant] = useState("");
  const [ifJobsPostedByCompanyResponse, setIfJobsPostedByCompanyResponse] = useState(false);
  const [loading, setLoading] = useState(true);

  const userRole = sessionStorage.getItem('type') || sessionStorage.getItem('role');

  const dictionaryToArrayOfObjects = (dictionary) => {
    return Object.entries(dictionary).map(([key, value]) => ({ key, value }));
  };

  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchData = async () => {
      setLoading(true);
      let currentCompany = companyDetails;

      // 1. Fetch Company Details if not in state
      if (!currentCompany && id) {
        try {
          const companyResponse = await fetch(
            "http://127.0.0.1:8000/ritehyre/getcompanybyid/",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: "Token " + sessionStorage.getItem("authtoken"),
              },
              body: JSON.stringify({ companyid: id }),
            }
          );

          if (companyResponse.ok) {
            const companyResData = await companyResponse.json();
            if (companyResData.errmsg) {
              setExceptionMessage(companyResData.errmsg);
              setVariant("danger");
              setIfJobsPostedByCompanyResponse(true);
              setLoading(false);
              return;
            }
            currentCompany = companyResData;
            setCompanyDetails(companyResData);
          }
        } catch (error) {
          console.error("Error fetching company details:", error);
        }
      }

      // 2. Fetch Jobs for this company
      if (currentCompany) {
        try {
          const companyIdToQuery = currentCompany.company_id || currentCompany._id;
          
          if (!companyIdToQuery) {
            console.error("Missing company identifier for jobs query");
            setLoading(false);
            return;
          }

          const response = await fetch(
            "http://127.0.0.1:8000/ritehyre/jobspostedbycompany/",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: "Token " + sessionStorage.getItem("authtoken"),
              },
              body: JSON.stringify({ company_id: companyIdToQuery }),
            }
          );

          if (response.ok) {
            const responseData = await response.json();
            if (responseData.errmsg) {
              setExceptionMessage(responseData.errmsg);
              setVariant("danger");
              setIfJobsPostedByCompanyResponse(true);
            } else {
              const jobsData = responseData.jobs || [];
              setJobDetails(jobsData);
              
              setRecruiterData(responseData.recruiter_details || []);
              sessionStorage.setItem("allrecruiters", JSON.stringify(responseData.recruiter_details || []));
            }
          }
        } catch (error) {
          console.error("Error fetching jobs:", error);
          setExceptionMessage("Failed to load job opportunities.");
          setVariant("danger");
          setIfJobsPostedByCompanyResponse(true);
        }
      }
      setLoading(false);
    };

    fetchData();
  }, [id]);

  const SendJobData = (jobdata) => {
    sessionStorage.setItem("jobdetails", JSON.stringify(jobdata));
    sessionStorage.setItem("allrecruiters", JSON.stringify(recruiterData));
    navigate("/jobfulldetails/" + (jobdata.job_id || jobdata._id));
  };

  const companyName = companyDetails?.company_name || 'Company Details';

  return (
    <div className="company-view-container">
      {/* Dynamic Navbar */}
      {sessionStorage.type === "candidate" ? (
        <Candidatenavbar />
      ) : sessionStorage.type === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? <RecruiterMemberNavbar /> : <Recruiternavbar />
      ) : sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}

      <ToastNotification
        show={ifJobsPostedByCompanyResponse}
        onClose={() => setIfJobsPostedByCompanyResponse(false)}
        message={exceptionMessage}
        variant={variant}
      />

      {/* Profile Header */}
      <header className="company-profile-header">
        <div className="header-content-inner">
          <div className="company-avatar-large">
            {companyName?.charAt(0)}
          </div>

          <div className="company-main-meta">
            <h1>{companyName}</h1>
            <div className="company-sub-info">
              <div className="info-stat">
                <FiBriefcase /> {companyDetails?.industry_sector || companyDetails?.industry || 'Professional Services'}
              </div>
              <div className="info-stat">
                <FiMapPin /> {companyDetails?.city || 'Remote/India'}
              </div>
              {companyDetails?.company_website && (
                <div className="info-stat">
                  <FiGlobe />
                  <a href={companyDetails.company_website.startsWith('http') ? companyDetails.company_website : `https://${companyDetails.company_website}`} target="_blank" rel="noopener noreferrer">
                    {companyDetails.company_website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
              <div className="info-stat">
                <FiMail /> {companyDetails?.contact_email || companyDetails?.email || 'Contact via Portal'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Jobs Section */}
      <main className="listings-wrapper">
        <div className="listings-title-row">
          <h2>Current Opportunities</h2>
          <span className="badge bg-dark px-3 py-2">{jobdetails.length} Open Roles</span>
        </div>

        <div className="job-cards-grid">
          {loading ? (
            <div className="empty-view">
              <p>Loading company opportunities...</p>
            </div>
          ) : jobdetails.length > 0 ? (
            jobdetails.map((job, idx) => {
            const cleanValue = (val) => {
              if (!val) return null;
              const s = String(val).trim();
              if (!s || s === "null" || s === "undefined" || s === "Not Specified" || s === "N/A" || /^[ \-–—]+$/.test(s)) return null;
              return s;
            };
            
            const jobTitle = cleanValue(job.job_designation) || cleanValue(job.job_title) || cleanValue(job.jobdesignation) || cleanValue(job.jobtitle) || cleanValue(job.title) || cleanValue(job.role) || "Job Opportunity";
            
            // Function to infer domain from title if missing or vague
            const getInferredDomain = (title) => {
              const t = title.toLowerCase();
              if (t.includes('frontend') || t.includes('react') || t.includes('angular') || t.includes('vue')) return 'Frontend Development';
              if (t.includes('backend') || t.includes('node') || t.includes('python') || t.includes('java') || t.includes('golang') || t.includes('c#') || t.includes('.net')) return 'Backend Development';
              if (t.includes('fullstack') || t.includes('full stack')) return 'Fullstack Development';
              if (t.includes('android') || t.includes('ios') || t.includes('flutter') || t.includes('react native') || t.includes('mobile')) return 'Mobile Development';
              if (t.includes('data scientist') || t.includes('data analyst') || t.includes('machine learning') || t.includes('python')) return 'Data Science';
              if (t.includes('devops') || t.includes('cloud') || t.includes('aws') || t.includes('azure') || t.includes('sre')) return 'DevOps & Cloud';
              if (t.includes('ui') || t.includes('ux') || t.includes('design')) return 'UI/UX Design';
              if (t.includes('qa') || t.includes('tester') || t.includes('testing') || t.includes('automation')) return 'Quality Assurance';
              if (t.includes('software') || t.includes('engineer') || t.includes('developer')) return 'Software Engineering';
              if (t.includes('manager') || t.includes('lead') || t.includes('product') || t.includes('scrum')) return 'Management';
              if (t.includes('hr') || t.includes('recruiter') || t.includes('human resources')) return 'Human Resources';
              if (t.includes('sales') || t.includes('marketing') || t.includes('business')) return 'Business & Sales';
              return null;
            };

            const jobCategory = cleanValue(Array.isArray(job.matching_domains) ? job.matching_domains[0] : job.matching_domains) || 
                               cleanValue(job.domain) || 
                               cleanValue(job.domains) || 
                               getInferredDomain(jobTitle) ||
                               cleanValue(job.job_domain) || 
                               cleanValue(job.industry) ||
                               cleanValue(job.job_category) || 
                               cleanValue(job.job_type) || 
                               cleanValue(job.department) || 
                               cleanValue(companyDetails?.industry_sector) ||
                               cleanValue(companyDetails?.industry) ||
                               "General Role";
              
              return (
                <div className="opportunity-card opportunity-card-compact" key={idx}>
                  <span className="opportunity-badge">{jobCategory}</span>
                  <h4 className="opportunity-title">{jobTitle}</h4>
                  
                  <div className="opportunity-info-grid">
                    <div className="info-item">
                      <FiMapPin className="info-icon" />
                      <span>{cleanValue(job.location) || cleanValue(job.job_location) || cleanValue(companyDetails?.city) || 'Remote'}</span>
                    </div>
                    <div className="info-item">
                      <FiDollarSign className="info-icon" />
                      <span>{cleanValue(job.salary) || cleanValue(job.ctc) || 'Best in Industry'}</span>
                    </div>
                    <div className="info-item">
                      <FiBriefcase className="info-icon" />
                      <span>{cleanValue(job.job_category) || cleanValue(job.experience_required) || cleanValue(job.experience) || 'Not Specified'}</span>
                    </div>
                  </div>

                  <button className="btn-view-details" onClick={() => SendJobData(job)}>
                    View Details <FiArrowRight />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="empty-view">
              <FiInfo size="2x" className="mb-3 opacity-25" />
              <h4>No active positions found</h4>
              <p className="text-muted">
                {userRole !== 'candidate' 
                  ? "You must be logged in as a candidate to view and apply for jobs."
                  : "This company hasn't posted any jobs at the moment. Please check back later."}
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />

      {companyDetails && (
        <TrackUserHistory
          type={userRole}
          id={sessionStorage.getItem('id')}
          pathname={location.pathname}
          event="VIEW_COMPANY"
        />
      )}
    </div>
  );
}

export default ViewCompanyDetails;