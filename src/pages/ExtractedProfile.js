import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useState, useEffect } from "react";
import ToastNotification from "../components/ToastNotification";
import { Card, Button, ListGroup, Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faBriefcase, faBuilding, faMapMarkerAlt, faCalendarAlt, 
    faCalendarCheck, faStar, faGraduationCap, faCertificate, 
    faUniversity, faCalendarDay, faPercent, faTools, 
    faProjectDiagram, faClipboardList, faUser, faClock, 
    faInfoCircle, faGlobe 
} from "@fortawesome/free-solid-svg-icons";
import './ExtractedProfile.css';

const ExtractedProfile = () => {
    const [resume, setResume] = useState([]);
    const [ifResponse, setIfResponse] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState("");
    const [showToast, setShowToast] = useState(false);

    const navigate = useNavigate();

    const formatKey = (key) => {
        if (!key || !isNaN(key)) return "";
        
        const knownKeys = {
            "jobtitle": "Job Title",
            "companyname": "Company Name",
            "startdate": "Start Date",
            "enddate": "End Date",
            "responsibilitiesandachievements": "Responsibilities and Achievements",
            "educationaldetails": "Educational Details",
            "degree": "Degree",
            "institution": "Institution",
            "yearofpassing": "Year of Passing",
            "percentage": "Percentage",
            "certifications": "Certifications",
            "projecttitle": "Project Title",
            "projectdescription": "Project Description",
            "role": "Role",
            "duration": "Duration",
            "workexperience": "Work Experience",
            "personalinfo": "Personal Info",
            "domain": "Domain",
            "domains": "Domains"
        };

        const lowerKey = key.toLowerCase().replace(/_/g, "");
        if (knownKeys[lowerKey]) return knownKeys[lowerKey];

        // Fallback for unexpected keys
        return key.replace(/([a-z])([A-Z])/g, '$1 $2')
            .replace(/_/g, ' ')
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(" ");
    };

    const getIconForKey = (lowerKey) => {
        const iconMap = {
            "jobtitle": faBriefcase,
            "companyname": faBuilding,
            "location": faMapMarkerAlt,
            "startdate": faCalendarAlt,
            "enddate": faCalendarCheck,
            "responsibilitiesandachievements": faStar,
            "educationaldetails": faGraduationCap,
            "degree": faCertificate,
            "institution": faUniversity,
            "yearofpassing": faCalendarDay,
            "percentage": faPercent,
            "certifications": faCertificate,
            "projecttitle": faProjectDiagram,
            "projectdescription": faClipboardList,
            "skill": faTools,
            "skills": faTools,
            "role": faUser,
            "duration": faClock,
            "workexperience": faBriefcase,
            "personalinfo": faUser,
            "domain": faGlobe,
            "domains": faGlobe
        };
        return iconMap[lowerKey] || null;
    };

    const renderValue = (key, value, depth = 0) => {
        if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) return null;
        if (Array.isArray(value) && value.length === 0) return null;

        const isNumericKey = !isNaN(key) && String(key).trim() !== "";
        const formattedTitle = formatKey(key);
        const lowerKey = key.toLowerCase().replace(/_/g, "");
        const icon = getIconForKey(lowerKey);
        
        const renderHeader = (isTitle = false) => {
            if (isNumericKey) return null;
            if (isTitle) {
                if (depth > 0) {
                    return (
                        <h6 className="fw-bold mb-2 mt-3" style={{ color: '#1a3a6d', fontSize: '1.05rem' }}>
                            {icon && <FontAwesomeIcon icon={icon} className="me-2 text-primary" />}
                            {formattedTitle}
                        </h6>
                    );
                }
                return (
                    <h5 className="extracted-profile-section-title">
                        {icon && <FontAwesomeIcon icon={icon} className="me-2 text-primary" />}
                        {formattedTitle}
                    </h5>
                );
            }
            return (
                <strong>
                    {icon && <FontAwesomeIcon icon={icon} className="me-2 text-primary" />}
                    {formattedTitle}:
                </strong>
            );
        };

        if (typeof value === "string" || typeof value === "number") {
            const stringVal = String(value);

            if (["skill", "skills", "domain", "domains"].includes(lowerKey)) {
                const pills = stringVal.split(",").map(s => s.trim()).filter(s => s !== "");
                if (pills.length > 0) {
                    return (
                        <div key={key} className="mb-4">
                            {renderHeader(true)}
                            <div className="d-flex flex-wrap gap-2 mt-2">
                                {pills.map((item, index) => (
                                    <span key={index} className="extracted-skill-badge">{item}</span>
                                ))}
                            </div>
                        </div>
                    );
                }
            }

            return (
                <div key={key} className="extracted-profile-text mb-2">
                    {renderHeader(false)} 
                    <span className="ms-2">{value}</span>
                </div>
            );
        }

        if (Array.isArray(value) && value.every(item => typeof item === "string" || typeof item === "number")) {
            const filteredValues = value.filter(item => String(item).trim() !== "");
            if (filteredValues.length === 0) return null;

            if (["skill", "skills", "domain", "domains"].includes(lowerKey)) {
                return (
                    <div key={key} className="mb-4">
                        {renderHeader(true)}
                        <div className="d-flex flex-wrap gap-2 mt-2">
                            {filteredValues.map((item, index) => (
                                <span key={index} className="extracted-skill-badge">{item}</span>
                            ))}
                        </div>
                    </div>
                );
            }

            if (depth > 0) {
                // If it's a single item, render inline for a cleaner look
                if (filteredValues.length === 1) {
                    return (
                        <div key={key} className="extracted-profile-text mb-2">
                            {renderHeader(false)}
                            <span className="ms-2">{filteredValues[0]}</span>
                        </div>
                    );
                }
                
                return (
                    <div key={key} className="mb-3 mt-2">
                        <div className="extracted-profile-text">
                            <strong>
                                {icon && <FontAwesomeIcon icon={icon} className="me-2 text-primary" />}
                                {formattedTitle}:
                            </strong>
                            <ul className="mb-0 mt-2 ps-4" style={{ color: '#475569', fontSize: '0.95rem' }}>
                                {filteredValues.map((item, index) => (
                                    <li key={index} className="mb-1">{item}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                );
            }
            return (
                <div key={key} className="mb-4">
                    {renderHeader(true)}
                    <div className="extracted-list-group">
                        {filteredValues.map((item, index) => (
                            <div key={index} className="extracted-list-item">{item}</div>
                        ))}
                    </div>
                </div>
            );
        }

        if (Array.isArray(value) && value.every(item => typeof item === "object" && item !== null)) {
            return (
                <div key={key} className="mb-4">
                    {renderHeader(true)}
                    {value.map((item, index) => (
                        <div key={index} className="extracted-item-card mb-3">
                            {Object.entries(item).map(([subkey, subvalue]) =>
                                renderValue(subkey, subvalue, depth + 1)
                            )}
                        </div>
                    ))}
                </div>
            );
        }

        if (typeof value === "object" && value !== null) {
            return (
                <div key={key} className="mb-4">
                    {renderHeader(true)}
                    <div className="ps-3 border-start">
                        {Object.entries(value).map(([subkey, subvalue]) =>
                            renderValue(subkey, subvalue, depth + 1)
                        )}
                    </div>
                </div>
            );
        }

        return null;
    };

    useEffect(() => {
        const retrieveResume = async () => {
            try {
                const response = await fetch(
                    "http://127.0.0.1:8000/ritehyre/retrieveresume/",
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: sessionStorage.getItem('id'), event: "retrieve" }),
                    }
                );
                const responseData = await response.json();
                if (responseData.resume) {
                    setResume(responseData.resume);
                    setIfResponse(true);
                } else if (responseData.errmsg) {
                    setIfResponse(false);
                    setAlertMessage(responseData.errmsg);
                    setAlertType("error");
                    setShowToast(true);
                }
            } catch (error) {
                console.error("Fetch error:", error);
            }
        };
        retrieveResume();
    }, []);

    const handleDeleteResume = async () => {
        if (!window.confirm("Are you sure you want to delete your resume data?")) return;
        
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/retrieveresume/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: sessionStorage.getItem('id'), event: "delete" }),
                }
            );
            const responseData = await response.json();
            if (responseData.successmsg) {
                setIfResponse(false);
                setAlertMessage(responseData.successmsg);
                setAlertType("success");
                setShowToast(true);
            }
        } catch (error) {
            console.error("Delete error:", error);
        }
    };

    return (
        <div className="extracted-profile-page">
            <Candidatenavbar />
            <ToastNotification
                show={showToast}
                message={alertMessage}
                variant={alertType === "error" ? "danger" : "success"}
                onClose={() => setShowToast(false)}
            />

            <div className="extracted-profile-container">
                <header className="extracted-profile-header">
                    <h1 className="extracted-profile-title">Career Snapshot</h1>
                    <p className="extracted-profile-subtitle">Review your extracted resume details for accuracy and completeness.</p>
                </header>

                {!ifResponse ? (
                    <div className="extracted-profile-card empty-state-container text-center">
                        <div className="empty-state-icon">📄</div>
                        <h4 className="mb-3">No Resume Profile Found</h4>
                        <p className="text-muted mb-4">Please upload your resume to see your extracted profile details here.</p>
                        <Button 
                            className="btn-upload-resume"
                            onClick={() => navigate("/resumeupload")}
                        >
                            Upload Resume
                        </Button>
                    </div>
                ) : (
                    <div className="extracted-profile-card">
                        <section className="resume-details-grid">
                            {Object.entries(resume).map(([key, value]) =>
                                renderValue(key, value)
                            )}
                        </section>

                        <div className="extracted-profile-actions">
                            <Button 
                                className="btn-upload-resume"
                                onClick={() => navigate("/resumeupload")}
                            >
                                Update Resume
                            </Button>
                            <Button 
                                className="btn-delete-resume"
                                onClick={handleDeleteResume}
                            >
                                Delete Profile Data
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            <Footer />
        </div>
    );
};

export default ExtractedProfile;
