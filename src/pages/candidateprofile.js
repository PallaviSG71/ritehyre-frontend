import Candidatenavbar from "../components/candidatenavbar";
import { useState, useEffect, useRef } from "react";
import Footer from "../components/footer";
import TrackUserHistory from "../components/trackuserhistory";
import { useLocation, useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { Alert, Card, Form, Row, Col, Button, Modal, Spinner } from "react-bootstrap";
import image from "../images/gender neutral profile picture.png";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare, faPencilAlt, faDownload, faTrash, faGraduationCap, faBriefcase, faCertificate, faCogs, faHistory, faFileAlt, faShieldHalved, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import ConfirmationModal from '../components/ConfirmationModal';
import ToastNotification from '../components/ToastNotification';
import "../Candidate.css";



function CandidateProfile() {
  const [formData, setFormData] = useState({});
  const [editingField, setEditingField] = useState(null);
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [ifResponse, setIfResponse] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPositionModal, setShowPositionModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [positionData, setPositionData] = useState({
    title: "",
    company: "",
    employmentType: "",
    location: "",
    isCurrent: true,
    startMonth: "",
    startYear: "",
    endMonth: "",
    endYear: "",
  });
  const [educationData, setEducationData] = useState({
    qualificationType: "",
    schoolName: "",
    collegeName: "",
    courseName: "",
    specialization: "",
    board: "",
    medium: "",
    gradingSystem: "",
    startYear: "",
    endYear: "",
    passingYear: "",
    courseType: "",
    grade: "",
  });
  const [educationEntries, setEducationEntries] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [eduStep, setEduStep] = useState(1);


  const [skills, setSkills] = useState([]);
  const [editingSkills, setEditingSkills] = useState(false);
  const [tempSkills, setTempSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [suggestedSkills, setSuggestedSkills] = useState([]);

  const [profileSummary, setProfileSummary] = useState("");
  const [editingSummary, setEditingSummary] = useState(false);
  const [tempSummary, setTempSummary] = useState("");

  const [activeSection, setActiveSection] = useState("Academics");

  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [careerPreferences, setCareerPreferences] = useState({
    looking_for: [],
    availability: "",
    locations: []
  });
  const [tokens, setTokens] = useState(100);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [tempPreferences, setTempPreferences] = useState({
    looking_for: [],
    availability: "",
    locations: []
  });
  const [locationInput, setLocationInput] = useState("");
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  const pfpInputRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();
  const token = sessionStorage.getItem("authtoken");

  const fields = [
    ["name", "Name"],
    ["email", "Email"],
    ["phone_no", "Phone Number"],
    ["age", "Age"],
    ["gender", "Gender"],
    ["address", "Address", true],
  ];

  const educationLevels = [
    "BCA - Bachelor of Computer Applications",
    "B.Tech - Bachelor of Technology",
    "B.Sc - Bachelor of Science",
    "B.Com - Bachelor of Commerce",
    "MCA - Master of Computer Applications",
    "M.Tech - Master of Technology",
    "M.Sc - Master of Science",
    "MBA - Master of Business Administration",
    "SSLC",
    "PUC",
    "Diploma",
    "Other",
  ];

  const specializations = [
    "Computer Applications (General)",
    "Computer Science and Engineering",
    "Information Technology",
    "Electronics and Communication",
    "Mechanical Engineering",
    "Civil Engineering",
    "Accountancy",
    "Business Management",
    "Pure Sciences",
    "Arts & Humanities",
  ];

  const gradingSystems = [
    "Scale 10 Grading System",
    "Scale 4 Grading System",
    "% Marks of 100 Maximum",
    "Course Requires a Pass",
  ];

  const qualificationTypes = [
    "Class X",
    "Class XII",
    "Graduate/Diploma",
    "Post Graduate",
    "Doctorate",
  ];

  const boards = [
    "State Board",
    "CBSE",
    "ICSE",
    "Karnataka",
    "Maharashtra",
    "Delhi",
    "Tamil Nadu",
    "Other",
  ];

  const mediums = ["English", "Hindi", "Kannada", "Marathi", "Other"];

  const courseTypes = ["Full Time", "Part Time", "Correspondence"];

  const lookingForOptions = ["Internships", "Jobs"];
  const availabilityOptions = ["15 Days or less", "1 Month", "2 Months", "3 Months", "More than 3 Months"];
  const locationOptions = [
    "Bengaluru", "Mumbai", "Pune", "Chennai", "Hyderabad",
    "Gurugram", "Noida", "Ahmedabad", "Delhi / NCR", "Kolkata", "Remote"
  ];


  useEffect(() => {
    if (!token) {
      setAlertMessage("Invalid session. Please login again.");
      setVariant("danger");
      setLoading(false);
      navigate("/login");
      return;
    }

    async function fetchProfile() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/candidateprofile/",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Token " + token,
            },
          }
        );

        const candidateData = await response.json();

        if (!response.ok || candidateData.errmsg) {
          setAlertMessage(candidateData.errmsg || "Unable to load profile");
          setVariant("danger");
        } else {

          let eduEntries = [];
          if (candidateData.education_history) {
            try {
              eduEntries = typeof candidateData.education_history === 'string'
                ? JSON.parse(candidateData.education_history)
                : candidateData.education_history;
            } catch (e) {
              console.error("Error parsing education_history:", e);
            }
          }

          // Fallback to extracted_data if education_history is empty or missing valid entries
          const hasValidEdu = eduEntries && eduEntries.length > 0 && eduEntries.some(e => e.courseName || e.degree);
          
          if (!hasValidEdu) {
            const extEdu = candidateData.extracted_data?.Education_history || 
                           candidateData.extracted_data?.education_history || 
                           candidateData.extracted_data?.Education || 
                           candidateData.extracted_data?.education || [];
            
            if (Array.isArray(extEdu) && extEdu.length > 0) {
              eduEntries = extEdu.map(item => {
                const degree = (item.degree || item.courseName || item.qualification || "").toLowerCase();
                const isSchool = degree.includes("class") || degree.includes("school") || degree.includes("board") ||
                  degree.includes("x") || degree.includes("10th") || degree.includes("12th") ||
                  degree.includes("puc") || degree.includes("sslc");

                return {
                  qualificationType: isSchool ? (degree.includes("xii") || degree.includes("12th") || degree.includes("puc") ? "Class XII" : "Class X") : "Graduate/Diploma",
                  collegeName: !isSchool ? (item.institution || item.collegeName || item.schoolName || "") : "",
                  schoolName: isSchool ? (item.institution || item.collegeName || item.schoolName || "") : "",
                  courseName: !isSchool ? (item.degree || item.courseName || "") : "",
                  specialization: item.specialization || "",
                  board: isSchool ? (item.board || "State Board") : "",
                  medium: item.medium || "English",
                  gradingSystem: item.gpaOrPercentage ? "% Marks of 100 Maximum" : "",
                  startYear: item.duration?.split('-')[0]?.trim() || item.startYear || "",
                  endYear: item.duration?.split('-')[1]?.trim() || item.endYear || item.passingYear || "",
                  passingYear: isSchool ? item.duration?.split('-')[1]?.trim() || item.passingYear || "" : "",
                  courseType: "Full Time",
                  grade: item.gpaOrPercentage || item.grade || "",
                };
              });
            }
          }


          const occupation = candidateData.occupation || "";
          let parsedOccupation = { title: "" };
          if (occupation && occupation.startsWith("{")) {
            try {
              parsedOccupation = JSON.parse(occupation);
            } catch (e) {
              parsedOccupation = { title: occupation };
            }
          } else {

            const extractedWork = candidateData.extracted_data?.Work_history || candidateData.extracted_data?.WorkExperience || [];
            if ((!occupation || occupation === "") && extractedWork.length > 0) {
              const latestWork = extractedWork[0];
              const duration = latestWork.duration || "";
              const [start, end] = duration.includes('-') ? duration.split('-').map(s => s?.trim()) : [duration, ""];

              parsedOccupation = {
                title: latestWork.job_title || latestWork.title || "",
                company: latestWork.company_name || latestWork.company || "",
                employmentType: "Full Time",
                location: latestWork.location || "",
                isCurrent: !end || end.toLowerCase().includes("present") || end.toLowerCase().includes("till date"),
                startMonth: start?.split(' ')[0] || "",
                startYear: start?.split(' ')[1] || "",
                endMonth: (end && !end.toLowerCase().includes("present")) ? (end.split(' ')[0] || "") : "",
                endYear: (end && !end.toLowerCase().includes("present")) ? (end.split(' ')[1] || "") : "",
              };
            } else {
              parsedOccupation = { title: occupation };
            }
          }


          const rawPrefs = candidateData.career_preferences || {};
          const prefs = {
            looking_for: Array.isArray(rawPrefs.looking_for) ? rawPrefs.looking_for : [],
            availability: rawPrefs.availability || "",
            locations: Array.isArray(rawPrefs.locations) ? rawPrefs.locations : []
          };
          setCareerPreferences(prefs);

          setEducationEntries(eduEntries);


          const flattenSkills = (skillsData) => {
            if (!skillsData) return [];
            if (typeof skillsData === 'string') {
              return skillsData.split(',').map(s => s.trim()).filter(Boolean);
            }
            if (Array.isArray(skillsData)) {
              let result = [];
              skillsData.forEach(item => {
                if (typeof item === 'string') {
                  result.push(item);
                } else if (item && typeof item === 'object') {
                  if (item.keywords && Array.isArray(item.keywords)) {
                    result.push(...item.keywords);
                  } else {
                    result.push(...flattenSkills(Object.values(item)));
                  }
                }
              });
              return result;
            }
            if (typeof skillsData === 'object') {
              return flattenSkills(Object.values(skillsData));
            }
            return [];
          };

          let parsedSkills = [];
          if (candidateData.skills) {
            try {
              const parsed = typeof candidateData.skills === 'string'
                ? JSON.parse(candidateData.skills)
                : candidateData.skills;
              parsedSkills = flattenSkills(parsed);
            } catch (e) {
              parsedSkills = flattenSkills(candidateData.skills);
            }
          }
          parsedSkills = parsedSkills.filter(s => typeof s === 'string').map(s => s.trim());
          setSkills(parsedSkills);


          let extractedSkills = [];
          if (candidateData.extracted_data?.Skills) {
            extractedSkills = flattenSkills(candidateData.extracted_data.Skills);
          }
          extractedSkills = extractedSkills.filter(s => typeof s === 'string').map(s => s.trim());


          const newSuggested = extractedSkills.filter(s => !parsedSkills.map(p => p.toLowerCase()).includes(s.toLowerCase()));
          setSuggestedSkills(newSuggested);


          let summaryText = candidateData.profile_summary ||
            candidateData.extracted_data?.Profile_Summary ||
            candidateData.extracted_data?.Summary ||
            candidateData.extracted_data?.Objective ||
            candidateData.extracted_data?.summaryOrObjective || "";

          if (typeof summaryText !== "string") {
            summaryText = JSON.stringify(summaryText);
          }
          setProfileSummary(summaryText);

          setFormData({
            id: candidateData.id || "",
            name: candidateData.name || "",
            email: candidateData.email || "",
            phone_no: candidateData.phone_no || "",
            age: candidateData.age || "",
            gender: candidateData.gender || "",
            address: candidateData.address || "",
            occupation: occupation,
            profile_summary: summaryText,
            work_experience: candidateData.work_experience || [],
            extracted_data: candidateData.extracted_data || {},
          });

          setPositionData({
            title: parsedOccupation.title || "",
            company: parsedOccupation.company || "",
            employmentType: parsedOccupation.employmentType || "",
            location: parsedOccupation.location || "",
            isCurrent: parsedOccupation.isCurrent !== undefined ? parsedOccupation.isCurrent : true,
            startMonth: parsedOccupation.startMonth || "",
            startYear: parsedOccupation.startYear || "",
            endMonth: parsedOccupation.endMonth || "",
            endYear: parsedOccupation.endYear || "",
          });

          if (candidateData.resume) {
            setResumeFile(candidateData.resume);
          }

          if (candidateData.image) {
            setProfileImage(`http://127.0.0.1:8000/ritehyre/displayprofilepicture/?filename=${encodeURIComponent(candidateData.image)}`);
          }

          if (candidateData.tokens !== undefined) {
            setTokens(candidateData.tokens);
          }
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setAlertMessage("Server error. Please try again later.");
        setVariant("danger");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [token, navigate]);


  const handleSave = async (key, customValue = null) => {
    try {
      const valueToSave = customValue !== null ? customValue : formData[key];

      const idToUse = sessionStorage.getItem("id") || formData.phone_no || formData.email;

      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/editcandidateprofile/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + token,
          },
          body: JSON.stringify({
            id: idToUse,
            field: key,
            value: valueToSave || "",
          }),
        }
      );

      const res = await response.json();

      if (response.ok) {
        setVariant("success");
        setAlertMessage(res.successmsg || "Updated successfully");
        setIfResponse(true);
        setEditingField(null);


        if (key === "profile_summary") {
          setProfileSummary(valueToSave);
          setFormData(prev => ({ ...prev, profile_summary: valueToSave }));
        } else if (key === "career_preferences") {
          setCareerPreferences(JSON.parse(valueToSave));
          setShowPreferencesModal(false);
        } else if (key === "occupation") {
          setFormData(prev => ({ ...prev, occupation: valueToSave }));
          setShowPositionModal(false);
        } else if (key === "education_history") {
          const parsed = typeof valueToSave === 'string' ? JSON.parse(valueToSave) : valueToSave;
          setEducationEntries(parsed);
          setShowEducationModal(false);
        } else if (key === "skills") {
          const parsed = typeof valueToSave === 'string' ? JSON.parse(valueToSave) : valueToSave;
          setSkills(parsed);
          setEditingSkills(false);
        } else {
          setFormData(prev => ({ ...prev, [key]: valueToSave }));
        }
      } else {
        setVariant("danger");
        setAlertMessage(res.alertmsg || res.errmsg || "Update failed");
        setIfResponse(true);
      }
    } catch (error) {
      console.error("Update error:", error);
      setVariant("danger");
      setAlertMessage("Update failed due to server error");
      setIfResponse(true);
    }
    setTimeout(() => setAlertMessage(""), 3000);
  };


  const onDropResume = async (acceptedFiles) => {
    if (tokens < 6) {
      setVariant("danger");
      setAlertMessage("Insufficient Balance. You need at least 6 tokens to upload a resume.");
      setIfResponse(true);
      return;
    }

    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];


    if (file.size > 2 * 1024 * 1024) {
      setVariant("danger");
      setAlertMessage("File is too large. Max size is 2MB.");
      return;
    }

    setUploadingResume(true);
    const resumeFormData = new FormData();
    resumeFormData.append("selectedfile", file);
    resumeFormData.append("id", sessionStorage.getItem("id") || formData.phone_no || formData.email);
    resumeFormData.append("client_type", "candidate");

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/resumeupload/", {
        method: "POST",
        headers: {
          Authorization: "Token " + token,
        },
        body: resumeFormData,
      });
      const data = await response.json();

      if (response.ok && data.successmsg) {
        setVariant("success");
        setAlertMessage("Resume uploaded and analyzed successfully!");


        if (data.data) {
          sessionStorage.setItem("extracted_resume", JSON.stringify(data.data));
          if (data.null_fields) {
            sessionStorage.setItem("nullfields", JSON.stringify(data.null_fields));
          }


          setUploadingResume(false);


          setTimeout(() => {
            navigate("/datadisplay", { state: { data: data.data } });
          }, 1500);
        } else {
          window.location.reload();
        }
      } else {
        setVariant("danger");
        setAlertMessage(data.errmsg || data.alertmsg || "Failed to upload resume.");
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (error) {
      console.error("Upload error:", error);
      setVariant("danger");
      setAlertMessage("Error uploading resume. Please try again.");
      setTimeout(() => window.location.reload(), 1500);
    } finally {
      setUploadingResume(false);
    }
  };

  const { getRootProps: getResumeRootProps, getInputProps: getResumeInputProps, isDragActive: isResumeDragActive } = useDropzone({
    onDrop: onDropResume,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
          'application/rtf': ['.rtf']
    },
    maxFiles: 1
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleDeleteResume = async () => {
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = async () => {
    setShowConfirmModal(false);
    await handleSave("resume", "");
    setResumeFile(null);
    setVariant("success");
    setAlertMessage("Resume deleted successfully!");
  };

  const getResumeFilename = (path) => {
    if (!path) return "";
    const parts = path.split(/[/\\]/);
    let filename = parts[parts.length - 1] || "Resume Document";


    if (filename.includes("---")) {
      const extIndex = filename.lastIndexOf(".");
      const extension = extIndex !== -1 ? filename.substring(extIndex) : "";
      const baseName = extIndex !== -1 ? filename.substring(0, extIndex) : filename;

      const cleanBaseName = baseName.split("---")[0];
      return cleanBaseName + extension;
    }

    return filename;
  };

  const handlePfpUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append("image", file);
    uploadData.append("phonenumber", formData.phone_no || formData.email);
    uploadData.append("role", "candidate");

    try {
      const res = await fetch("http://127.0.0.1:8000/ritehyre/uploadimage/", {
        method: "POST",
        body: uploadData,
      });

      const data = await res.json();
      if (res.ok) {
        setVariant("success");
        setAlertMessage("Profile picture updated successfully!");
        setProfileImage(`http://127.0.0.1:8000/ritehyre/displayprofilepicture/?filename=${encodeURIComponent(data.image)}`);
      } else {
        setVariant("danger");
        setAlertMessage(data.errmsg || "Failed to upload image");
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (err) {
      setVariant("danger");
      setAlertMessage("Server error during upload");
      setTimeout(() => window.location.reload(), 1500);
    }
  };


  if (loading) {
    return (
      <>
        <Candidatenavbar />
      <div className="modern-loader-wrapper">
        <div className="triangle-dots-loader">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <p className="loader-text-premium">Loading Profile...</p>
      </div>
      </>
    );
  }

  return (
    <>
      <Candidatenavbar />
      <ToastNotification
        show={ifResponse}
        onClose={() => setIfResponse(false)}
        message={alertMessage}
        variant={variant}
      />

      <ConfirmationModal 
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Resume?"
        message="Are you sure you want to delete your current resume? This action cannot be undone."
        confirmText="Yes, Delete"
        cancelText="Cancel"
        variant="danger"
      />

      <div className="candidate-profile-container">
        <Row className="g-4 px-4 py-4">
          {/* Left Column: Fixed Profile and Menu */}
          <Col md={3}>
            <div className="sticky-sidebar">
              {/* Profile Card */}
              <Card className="profile-dashboard-card mb-4">
                <Card.Body className="text-center">
                  <div className="profile-image-container mb-3" onClick={() => pfpInputRef.current.click()}>
                    <img src={profileImage || image} alt="Profile" className="dashboard-avatar" />
                    <div className="avatar-edit-icon" style={{ backgroundColor: '#19183B' }}><FontAwesomeIcon icon={faPenToSquare} /></div>
                  </div>
                  <input type="file" ref={pfpInputRef} style={{ display: "none" }} accept="image/*" onChange={handlePfpUpload} />
                  <h4 className="dashboard-user-name">{formData.name}</h4>
                  <p className="dashboard-user-email">{formData.email}</p>
                  <div className="profile-mini-details text-start mt-3">
                    <p><strong>Phone:</strong> {formData.phone_no}</p>
                    <p><strong>Age:</strong> {formData.age}</p>
                    <p><strong>Gender:</strong> {formData.gender}</p>
                  </div>
                </Card.Body>
              </Card>

              {/* Navigation Card */}
              <Card className="profile-dashboard-card">
                <Card.Body className="p-0">
                  <div className="dashboard-menu">
                    {[
                      { id: "Academics", label: "Academics", icon: faGraduationCap },
                      { id: "WorkExperience", label: "Current Position", icon: faBriefcase },
                      { id: "Certificates", label: "Certificates", icon: faCertificate },
                      { id: "Skills", label: "Skills", icon: faCogs },
                      { id: "JobHistory", label: "Job History", icon: faHistory },
                      { id: "Resume", label: "Resume", icon: faFileAlt },
                      { id: "Aadhar", label: "Verify Your Aadhaar", icon: faShieldHalved },
                    ].map(item => (
                      <div
                        key={item.id}
                        className={`menu-item ${activeSection === item.id ? "active" : ""}`}
                        onClick={() => setActiveSection(item.id)}
                      >
                        <FontAwesomeIcon icon={item.icon} className="me-3 menu-icon" />
                        <span className="flex-grow-1">{item.label}</span>
                        <FontAwesomeIcon icon={faChevronRight} className="arrow-icon" />
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </div>
          </Col>

          {/* Right Column: Dynamic Content */}
          <Col md={9}>
            <Card className="profile-detail-card h-100 shadow-sm border-0" style={{ borderRadius: '24px' }}>
              <Card.Header className="bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                <h3 className="section-title-premium">{activeSection === "WorkExperience" ? "Current Position" : activeSection}</h3>
                <Button
                  className="btn-dark-blue rounded-pill px-3 shadow-sm"
                  size="sm"
                  onClick={() => {
                    if (activeSection === "Academics") navigate("/addeducationdetails");
                    if (activeSection === "WorkExperience") navigate("/addworkdetails");
                    if (activeSection === "Certificates") navigate("/addcertificatedetails");
                    if (activeSection === "Skills") navigate("/addskills");
                    if (activeSection === "Aadhar") navigate("/aadhaar");
                    if (activeSection === "Resume") navigate("/retrieveresume");



                  }}
                >
                  <FontAwesomeIcon icon={faPenToSquare} className="me-2 text-white" /> Edit
                </Button>
              </Card.Header>
              <Card.Body
                className="p-4 overflow-auto clickable-section-body"
                style={{ maxHeight: 'calc(100vh - 200px)', cursor: 'pointer' }}
                onClick={(e) => {
                  // If user clicked a button specifically, don't trigger the general navigation
                  if (e.target.closest('button')) return;

                  if (activeSection === "Academics") navigate("/addeducationdetails");
                  if (activeSection === "WorkExperience") navigate("/addworkdetails");
                  if (activeSection === "Certificates") navigate("/addcertificatedetails");
                  if (activeSection === "Skills") navigate("/addskills");
                  if (activeSection === "Resume") navigate("/retrieveresume");
                  if (activeSection === "Aadhar") navigate("/aadhaar");
                }}
              >
                {activeSection === "Academics" && (
                  <div className="section-content-premium">
                    {educationEntries && educationEntries.filter(edu => 
                      (edu.courseName && edu.courseName !== "Not Specified") || 
                      (edu.degree && edu.degree !== "Not Specified") || 
                      (edu.qualificationType && edu.qualificationType !== "Not Specified") ||
                      (edu.collegeName && edu.collegeName !== "Not Specified") ||
                      (edu.schoolName && edu.schoolName !== "Not Specified")
                    ).length > 0 ? (
                      educationEntries
                        .filter(edu => 
                          (edu.courseName && edu.courseName !== "Not Specified") || 
                          (edu.degree && edu.degree !== "Not Specified") || 
                          (edu.qualificationType && edu.qualificationType !== "Not Specified") ||
                          (edu.collegeName && edu.collegeName !== "Not Specified") ||
                          (edu.schoolName && edu.schoolName !== "Not Specified")
                        )
                        .map((edu, idx) => (
                        <div key={idx} className="edu-item-premium mb-4 p-3 rounded-4 border bg-light shadow-sm-hover">
                          <h5 className="fw-bold" style={{ color: '#19183B' }}>{edu.courseName || edu.degree || edu.qualificationType || "Degree/Qualification Not Set"}</h5>
                          <p className="subtitle mb-1 fw-semibold">{edu.collegeName || edu.schoolName || edu.institution || ""}</p>
                          <p className="meta mb-0 text-muted">
                            {(edu.startYear || edu.endYear || edu.passingYear) ? (
                              `${edu.startYear || ""} - ${edu.endYear || edu.passingYear || "Present"}`
                            ) : "Date not specified"}
                            {edu.grade && edu.grade !== "Not Specified" && ` • Grade: ${edu.grade}`}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-5">
                        <i className="bi bi-mortarboard fs-1 text-muted opacity-50"></i>
                        <p className="empty-msg mt-3">No academics details added yet.</p>
                        <Button className="btn-dark-blue px-4 rounded-pill" onClick={() => navigate("/addeducationdetails")}>Add Education</Button>
                      </div>
                    )}
                  </div>
                )}

                {activeSection === "WorkExperience" && (
                  <div className="section-content-premium">
                    {formData.work_experience && formData.work_experience.length > 0 ? (
                      formData.work_experience.map((data, idx) => (
                        <div key={idx} className="work-item-premium mb-3 p-3 rounded-4 border bg-light shadow-sm-hover">
                          <h5 className="fw-bold" style={{ color: '#19183B' }}>{data.title || data.position || data.job_title || data.jobTitle || data.role || data.designation || "No Title Set"}</h5>
                          <p className="subtitle mb-1 fw-semibold">{data.company || data.companyName || data.company_name || data.organization}</p>
                          <p className="meta mb-0 text-muted">
                            {(data.location && data.location !== "Not Specified") ? `${data.location} | ` : ""}
                            {data.startDate ? data.startDate : `${data.startMonth || ''} ${data.startYear || ''}`} – 
                            {data.isCurrent || data.isCurrentJob ? "Present" : (data.endDate || `${data.endMonth || ''} ${data.endYear || ''}`)}
                          </p>
                        </div>
                      ))
                    ) : formData.occupation ? (
                      (() => {
                        let data = {};
                        try { data = formData.occupation.startsWith("{") ? JSON.parse(formData.occupation) : { title: formData.occupation }; } catch { data = { title: formData.occupation }; }
                        return (
                          <div className="work-item-premium p-3 rounded-4 border bg-light shadow-sm-hover">
                            <h5 className="fw-bold" style={{ color: '#19183B' }}>{data.title || data.position || data.job_title || data.jobTitle || data.role || data.designation || "No Title Set"}</h5>
                            <p className="subtitle mb-1 fw-semibold">{data.company || data.companyName || data.company_name || data.organization}</p>
                            <p className="meta mb-0 text-muted">
                              {(data.location && data.location !== "Not Specified") ? `${data.location} | ` : ""}
                              {data.startDate ? data.startDate : `${data.startMonth || ''} ${data.startYear || ''}`} – 
                              {data.isCurrent || data.isCurrentJob ? "Present" : (data.endDate || `${data.endMonth || ''} ${data.endYear || ''}`)}
                            </p>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center py-5">
                        <i className="bi bi-briefcase fs-1 text-muted opacity-50"></i>
                        <p className="empty-msg mt-3">No current position details added yet.</p>
                        <Button className="btn-dark-blue px-4 rounded-pill" onClick={() => navigate("/addworkdetails")}>Add Current Position</Button>
                      </div>
                    )}
                  </div>
                )}

                {activeSection === "Certificates" && (
                  <div className="section-content-premium">
                    {formData.extracted_data?.certifications && formData.extracted_data.certifications.length > 0 ? (
                      formData.extracted_data.certifications.map((cert, idx) => (
                        <div key={idx} className="cert-item-premium mb-3 p-3 rounded-4 border bg-light shadow-sm-hover">
                          <h5 className="fw-bold" style={{ color: '#19183B' }}>{cert.name || cert.certificateName || cert.certificate_name || cert.title || "Certificate Name Not Set"}</h5>
                          <p className="meta mb-0 text-muted">
                            {cert.issuer || cert.institution || cert.issuing_organization || cert.organization || ""}
                            {(cert.dateIssued || cert.startDate || cert.date) && ` • ${cert.dateIssued || cert.startDate || cert.date}`}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-5">
                        <i className="bi bi-patch-check fs-1 text-muted opacity-50"></i>
                        <p className="empty-msg mt-3">No certificates added yet.</p>
                        <Button className="btn-dark-blue px-4 rounded-pill" onClick={() => navigate("/addcertificatedetails")}>Add Certificate</Button>
                      </div>
                    )}
                  </div>
                )}

                {activeSection === "Skills" && (
                  <div className="section-content-premium">
                    {skills.length > 0 ? (
                      <div className="d-flex flex-wrap gap-2">
                        {skills.map((s, i) => (
                          <span key={i} className="skill-pill-premium px-3 py-2 rounded-pill fw-medium">{s}</span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-5">
                        <i className="bi bi-cpu fs-1 text-muted opacity-50"></i>
                        <p className="empty-msg mt-3">No skills added yet.</p>
                        <Button className="btn-dark-blue px-4 rounded-pill" onClick={() => navigate("/addskills")}>Add Skills</Button>
                      </div>
                    )}
                  </div>
                )}

                {activeSection === "Aadhar" && (
                  <div className="section-content-premium text-center py-5">
                    <div className="mb-4">
                      <i className="bi bi-shield-lock fs-1" style={{ color: '#19183B' }}></i>
                    </div>
                    <h4 className="fw-bold">Aadhaar Authentication</h4>
                    <p className="text-muted mx-auto" style={{ maxWidth: '400px' }}>
                      Complete your Aadhaar verification to build trust with recruiters and unlock premium job opportunities.
                    </p>
                    <Button
                      className="btn-dark-blue rounded-pill px-5 py-2 mt-3"
                      onClick={() => navigate("/aadhaar")}
                    >
                      Verify Now
                    </Button>
                  </div>
                )}

                {activeSection === "JobHistory" && (
                  <div className="text-center py-5">
                    <i className="bi bi-clock-history fs-1 text-muted opacity-50"></i>
                    <p className="empty-msg mt-3">Historical application data will appear here.</p>
                  </div>
                )}

                {activeSection === "Resume" && (
                  <div className="text-center py-4">
                    <div className="resume-display-card p-4 rounded-4 border bg-white shadow-sm mx-auto" style={{ maxWidth: '500px' }}>
                      <div className="mb-3">
                        <i className="bi bi-file-earmark-pdf fs-1" style={{ color: '#19183B' }}></i>
                      </div>
                      <h5 className="fw-bold mb-1" style={{ color: '#19183B' }}>{resumeFile ? getResumeFilename(resumeFile) : "No Resume Uploaded"}</h5>
                      <p className="text-muted small mb-4">
                        {resumeFile ? "Your professional resume is active and being used for job matches." : "Upload your resume to start applying for jobs."}
                      </p>

                      <div className="d-flex justify-content-center gap-2">
                        {resumeFile ? (
                          <>
                            <Button
                              className="btn-dark-blue rounded-pill px-4"
                              onClick={() => window.open(`http://127.0.0.1:8000/ritehyre/downloadresume/?filename=${encodeURIComponent(resumeFile)}`, '_blank')}
                            >
                              <FontAwesomeIcon icon={faDownload} className="me-2" /> Download
                            </Button>
                            <Button
                              variant="outline-danger"
                              className="rounded-pill px-4"
                              onClick={handleDeleteResume}
                            >
                              <FontAwesomeIcon icon={faTrash} className="me-2" /> Delete
                            </Button>
                          </>
                        ) : (
                          <Button
                            className="btn-dark-blue rounded-pill px-4"
                            onClick={() => navigate("/resumeupload")}
                          >
                            Upload Now
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 d-flex justify-content-center gap-3">
                      <Button className="btn-outline-dark-blue rounded-pill px-4" onClick={() => navigate("/retrieveresume")}>
                        View Full Analysis
                      </Button>
                      <Button className="btn-outline-dark-blue rounded-pill px-4" onClick={() => navigate("/resumeupload")}>
                        Update Resume
                      </Button>
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>

      <Footer />
      <TrackUserHistory
        type={sessionStorage.getItem("type") || "unknown"}
        id={formData.id || "unknown"}
        pathname={location.pathname}
        event="view_candidate_profile"
      />
    </>
  );
}

export default CandidateProfile;
