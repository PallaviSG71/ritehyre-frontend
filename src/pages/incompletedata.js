import Candidatenavbar from "../components/candidatenavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Footer from "../components/footer";
import FormFieldAdd from "../components/formfieldadd";
import { Button, Card, Spinner } from "react-bootstrap";
import { useEffect, useState } from "react";
import ToastNotification from "../components/ToastNotification";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileAlt, faExclamationCircle, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import "./IncompleteData.css";

function EditIncompleteData() {
  const [displayedData, setdisplayedData] = useState([]);
  const [personalInfo, setPersonalInfo] = useState([]);
  const [workExperience, setWorkExperience] = useState([]);
  const [formData, setFormData] = useState({});
  const [documentData, setDocumentData] = useState({});
  const [alertmsg, setalertmsg] = useState("");
  const [variant, setvariant] = useState("");
  const [loading, setLoading] = useState(false);
  const [ifEditIncompleteDataResponse, setIfEditIncompleteDataResponse] = useState(false);

  const inputDataStr = sessionStorage.getItem("nullfields");
  const inputData = inputDataStr ? JSON.parse(inputDataStr) : {};

  const analyzeInputData = () => {
    if (sessionStorage.type === "recruiter" || sessionStorage.type === "company") {
      setdisplayedData(Array.isArray(inputData["jd_null_fields"]) ? inputData["jd_null_fields"] : []);
    } else {
      setPersonalInfo(Array.isArray(inputData["personal_information"]) ? inputData["personal_information"] : []);
      setWorkExperience(Array.isArray(inputData["work_experience"]) ? inputData["work_experience"] : []);
    }
  };

  const sendData = async () => {
    // Validation to ensure all fields are filled
    const missingFields = [];
    if (sessionStorage.type === "recruiter" || sessionStorage.type === "company") {
      displayedData.forEach(field => {
        if (!formData[field]) missingFields.push(formatLabel(field));
      });
    } else {
      personalInfo.forEach(field => {
        if (!formData[field]) missingFields.push(formatLabel(field));
      });
      workExperience.forEach(field => {
        if (!formData[field]) missingFields.push(formatLabel(field));
      });
    }

    if (missingFields.length > 0) {
      setalertmsg(`Please fill all fields: ${missingFields.join(", ")}`);
      setvariant("warning");
      setIfEditIncompleteDataResponse(true);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/editincompletedata/",
        {
          method: "POST",
          headers: {
            "Content-type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify({
            extracted_document: documentData,
            edited_contents: formData,
            client_type: sessionStorage.type,
            id: sessionStorage.getItem("id"),
          }),
        },
      );

      if (response.ok) {
        const ResponseData = await response.json();
        setIfEditIncompleteDataResponse(true);
        if ("errmsg" in ResponseData || "alertmsg" in ResponseData) {
          setalertmsg(ResponseData.errmsg || ResponseData.alertmsg);
          setvariant(ResponseData.errmsg ? "danger" : "success");
        } else if (ResponseData.status === "success") {
          setalertmsg("Action completed successfully.");
          setvariant("success");
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        setalertmsg(errorData.errmsg || errorData.alertmsg || "Server returned an error. Please try again.");
        setvariant("danger");
        setIfEditIncompleteDataResponse(true);
      }
    } catch (error) {
      console.error("Submission error:", error);
      setalertmsg("A network error occurred. Please check your connection and try again.");
      setvariant("danger");
      setIfEditIncompleteDataResponse(true);
    } finally {
      setLoading(false);
    }
  };

  const formatLabel = (field) => {
    if (!field) return "";
    return field
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleFormDataChange = (fieldName, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));
  };

  useEffect(() => {
    analyzeInputData();
    if (sessionStorage.type === "recruiter" || sessionStorage.type === "company") {
      const jd = sessionStorage.getItem("extracted_jd");
      if (jd) setDocumentData(JSON.parse(jd));
    } else if (sessionStorage.type === "candidate") {
      const res = sessionStorage.getItem("extracted_resume");
      if (res) setDocumentData(JSON.parse(res));
    }
  }, []);

  const hasMissingData = (displayedData.length > 0) || (personalInfo.length > 0) || (workExperience.length > 0);

  return (
    <>
      {sessionStorage.getItem("type") === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? <RecruiterMemberNavbar /> : <Recruiternavbar />
      ) : sessionStorage.getItem("type") === "candidate" ? (
        <Candidatenavbar />
      ) : sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}

      <ToastNotification
        show={ifEditIncompleteDataResponse}
        onClose={() => setIfEditIncompleteDataResponse(false)}
        message={alertmsg}
        variant={variant}
      />

      <div className="incomplete-data-page">
        <Card className="incomplete-data-card">
          <div className="text-center mb-4">
            <FontAwesomeIcon
              icon={hasMissingData ? faExclamationCircle : faCheckCircle}
              size="3x"
              style={{ color: hasMissingData ? '#f59e0b' : '#10b981', marginBottom: '15px' }}
            />
            <h2 className="incomplete-data-title">Refine Your Data</h2>
            <p className="incomplete-data-subtitle">
              {hasMissingData
                ? "We detected some missing fields. Help us complete the profile for better accuracy."
                : "Great news! All fields have been successfully identified."}
            </p>
          </div>

          <div className="incomplete-data-form-container">
            {displayedData.length > 0 && (sessionStorage.type === "recruiter" || sessionStorage.type === "company") ? (
              displayedData.map((field) => (
                <div key={field} className="incomplete-data-field-wrapper">
                  <FormFieldAdd
                    fieldName={formatLabel(field)}
                    value={formData[field] || ""}
                    onInputChange={(name, val) => handleFormDataChange(field, val)}
                  />
                </div>
              ))
            ) : sessionStorage.type === "candidate" && (personalInfo.length > 0 || workExperience.length > 0) ? (
              <>
                {(Array.isArray(personalInfo) ? personalInfo : []).map((field) => (
                  <div key={field} className="incomplete-data-field-wrapper">
                    <FormFieldAdd
                      fieldName={formatLabel(field)}
                      value={formData[field] || ""}
                      onInputChange={(name, val) => handleFormDataChange(field, val)}
                    />
                  </div>
                ))}
                {(Array.isArray(workExperience) ? workExperience : []).map((field) => (
                  <div key={field} className="incomplete-data-field-wrapper">
                    <FormFieldAdd
                      fieldName={formatLabel(field)}
                      value={formData[field] || ""}
                      onInputChange={(name, val) => handleFormDataChange(field, val)}
                    />
                  </div>
                ))}
              </>
            ) : (
              <div className="incomplete-data-empty-state">
                Congratulations! You have no incomplete data to fill.
              </div>
            )}
          </div>

          {hasMissingData && (
            <button className="incomplete-data-submit-btn" onClick={sendData} disabled={loading}>
              {loading ? <Spinner size="sm" animation="border" /> : "Complete & Continue"}
            </button>
          )}
        </Card>
      </div>

      <Footer />
    </>
  );
}

export default EditIncompleteData;
