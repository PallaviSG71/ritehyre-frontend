import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import ToastNotification from "../components/ToastNotification";
import { FiBriefcase, FiCalendar, FiMapPin, FiClock, FiSearch } from "react-icons/fi";
import { Nav } from "react-bootstrap";
import "./CandidateApplies.css";

function CandidateApplies() {
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [ifApplies, setIfApplies] = useState(false);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ show: false, message: "", type: "" });
    const location = useLocation();
    const navigate = useNavigate();
    const id = sessionStorage.getItem("id");

    const [currentFilter, setCurrentFilter] = useState(location.state?.filter || 'total');

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchJobApplies();
    }, []);

    const fetchJobApplies = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/ritehyre/jobapplies/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ "id": id }),
            });
            const responseData = await response.json();
            
            if (responseData.applied_jobs && responseData.applied_jobs.length > 0) {
                setAppliedJobs(responseData.applied_jobs);
                setIfApplies(true);
            } else {
                setIfApplies(false);
            }
        } catch (error) {
            console.error('Error:', error);
            setToast({ show: true, message: "Error fetching applied jobs", type: "danger" });
        } finally {
            setLoading(false);
        }
    };

    const navigateToJobDetails = (job) => {
        sessionStorage.setItem("jobdetails", JSON.stringify(job.jobfulldetails || job));
        const jid = job.job_id || job.jobfulldetails?.job_id;
        if (jid) {
            navigate(`/jobfulldetails/${jid}`);
        } else {
            navigate("/jobfulldetails");
        }
    };

    const getStatusBadge = (status) => {
        const s = (status || 'applied').toLowerCase();
        if (s.includes('accept') || s.includes('hired')) return 'badge-accepted';
        if (s.includes('reject') || s.includes('decline')) return 'badge-rejected';
        if (s.includes('review') || s.includes('shortlist')) return 'badge-review';
        if (s.includes('pending')) return 'badge-pending';
        return 'badge-applied';
    };

    const getStatusLabel = (status) => {
        const s = (status || 'applied').toLowerCase();
        if (s.includes('accept') || s.includes('hired')) return 'Accepted';
        if (s.includes('reject') || s.includes('decline')) return 'Rejected';
        if (s.includes('review') || s.includes('shortlist')) return 'Under Review';
        if (s.includes('pending')) return 'Pending';
        return 'Applied';
    };

    const getFilteredJobs = () => {
        if (currentFilter === 'total') return appliedJobs;
        return appliedJobs.filter(job => {
            const s = (job.status || 'pending').toLowerCase();
            if (currentFilter === 'accepted') return s.includes('accept') || s.includes('hired');
            if (currentFilter === 'rejected') return s.includes('reject') || s.includes('decline');
            if (currentFilter === 'pending') return s.includes('pending') || s.includes('apply') || s.includes('review') || s.includes('shortlist') || s === 'applied';
            return true;
        });
    };

    const displayedJobs = getFilteredJobs();

    return (
        <>
            <Candidatenavbar />
            
            <ToastNotification 
                show={toast.show} 
                message={toast.message} 
                variant={toast.type} 
                onClose={() => setToast({ ...toast, show: false })} 
            />

            <div className="applied-jobs-page">
                <div className="applied-jobs-container">
                    <div className="applied-jobs-header-section">
                        <FiBriefcase size={48} color="#19183B" style={{ marginBottom: '20px' }} />
                        <h1 className="applied-jobs-title">My Career Journey</h1>
                        <p className="applied-jobs-subtitle">Manage and track all your job applications in one professional workspace.</p>
                        
                        <div className="applied-nav-wrapper">
                            <Nav variant="pills" activeKey={currentFilter} onSelect={(k) => setCurrentFilter(k)} className="justify-content-center">
                                <Nav.Item>
                                    <Nav.Link eventKey="total">All Applications</Nav.Link>
                                </Nav.Item>
                                <Nav.Item>
                                    <Nav.Link eventKey="accepted">Accepted</Nav.Link>
                                </Nav.Item>
                                <Nav.Item>
                                    <Nav.Link eventKey="pending">Pending</Nav.Link>
                                </Nav.Item>
                                <Nav.Item>
                                    <Nav.Link eventKey="rejected">Rejected</Nav.Link>
                                </Nav.Item>
                            </Nav>
                        </div>
                    </div>

                    <div>
                        {loading ? (
                            <div className="applied-loading">
                                <div className="spinner-grow text-primary" role="status" style={{width: '3rem', height: '3rem'}}></div>
                                <p className="mt-4 text-muted fw-500">Curating your applications...</p>
                            </div>
                        ) : displayedJobs.length > 0 ? (
                            <div className="applied-jobs-grid">
                                {displayedJobs.map((job, idx) => (
                                    <div key={job.application_id || idx} className="applied-job-card">
                                        <div className="applied-card-top">
                                            <div>
                                                <h4 className="applied-card-title" onClick={() => navigateToJobDetails(job)}>
                                                    {job.job_title || "Untitled Role"}
                                                </h4>
                                                <span className="applied-card-company">
                                                    <FiBriefcase style={{ marginRight: '8px', color: '#94a3b8' }} />
                                                    {job.company_name || "Confidential Company"}
                                                </span>
                                            </div>
                                            <div className="applied-card-logo">
                                                {job.company_name && job.company_name !== 'N/A' ? job.company_name.charAt(0) : <FiBriefcase />}
                                            </div>
                                        </div>

                                        <div className="applied-details-list">
                                            <div className="applied-detail-item">
                                                <span className="applied-detail-icon"><FiCalendar /></span>
                                                <span className="applied-detail-label">Applied On</span>
                                                <span className="applied-detail-value">
                                                    {job.applied_time ? new Date(job.applied_time).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                                                </span>
                                            </div>
                                            {job.location && job.location !== 'Not Specified' && (
                                                <div className="applied-detail-item">
                                                    <span className="applied-detail-icon"><FiMapPin /></span>
                                                    <span className="applied-detail-label">Location</span>
                                                    <span className="applied-detail-value">{job.location}</span>
                                                </div>
                                            )}
                                            <div className="applied-detail-item">
                                                <span className="applied-detail-icon"><FiClock /></span>
                                                <span className="applied-detail-label">Time</span>
                                                <span className="applied-detail-value">
                                                    {job.applied_time ? new Date(job.applied_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="applied-card-footer">
                                            <div className="applied-card-badges">
                                                <span className={`status-badge-pill ${getStatusBadge(job.status)}`}>
                                                    {getStatusLabel(job.status)}
                                                </span>
                                                {job.ccfr_score && (
                                                    <span className="ccfr-badge-pill">
                                                        ✦ CCFR {Math.round(job.ccfr_score)}%
                                                    </span>
                                                )}
                                            </div>
                                            <button 
                                                className="btn-view-details" 
                                                onClick={() => navigateToJobDetails(job)}
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="no-applied-jobs">
                                <FiSearch size={80} color="#cbd5e1" />
                                <h3>No Applications Found</h3>
                                <p>Your career journey starts here. Explore tailored opportunities that match your professional profile.</p>
                                <button className="btn-view-details" style={{ marginTop: '24px' }} onClick={() => navigate("/homepage")}>
                                    Discover Opportunities
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
}

export default CandidateApplies;
