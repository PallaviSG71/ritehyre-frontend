import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import Recruiternavbar from "./recruiternavbar";
import Companynavbar from "./companynavbar";
import Candidatenavbar from "./candidatenavbar";
import { Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Footer from "./footer";
import ToastNotification from "./ToastNotification";
import "../Candidate.css";
import { LuFile } from "react-icons/lu";

function DropFiles() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [alertmsg, setAlertmsg] = useState("");
  const [variant, setVariant] = useState("");
  const [ifJdUploadResponse, setIfJdUploadResponse] = useState(false);
  const [ifResumeUploadResponse, setIfResumeUploadResponse] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const role = sessionStorage.getItem("type") || sessionStorage.getItem("role");

  const loadingWidget = () => <Spinner animation="grow" size="sm" />;

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    } else {
      setSelectedFile(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
  });

  const handleUpload = async () => {
    if (!selectedFile) {
      setAlertmsg("Please select a file first.");
      setVariant("warning");
      setIfJdUploadResponse(true);
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("selectedfile", selectedFile);
    formData.append("filemname", selectedFile.name);
    formData.append("filetype", selectedFile.type);
    formData.append("id", sessionStorage.getItem("id"));
    formData.append("client_type", role);

    const uploadUrl =
      role === "candidate"
        ? "http://127.0.0.1:8000/ritehyre/resumeupload/"
        : "http://127.0.0.1:8000/ritehyre/jdupload/";

    try {
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          Authorization: "Token " + sessionStorage.getItem("authtoken"),
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.successmsg) {

        if (role === "candidate") {
          if (data.data) {
            sessionStorage.setItem("extracted_resume", JSON.stringify(data.data));
            sessionStorage.setItem("nullfields", JSON.stringify(data.null_fields || []));
            navigate("/datadisplay");
          } else {
            setAlertmsg(data.successmsg);
            setVariant("success");
            setIfJdUploadResponse(true);
          }
        } else {
          sessionStorage.setItem("extracted_jd", JSON.stringify(data.data));
          sessionStorage.setItem("nullfields", JSON.stringify(data.nullfields || []));
          navigate("/datadisplay");
        }
      } else {
        setAlertmsg(data.alertmsg || data.errmsg || "Upload failed.");
        setVariant("warning");
        setIfJdUploadResponse(true);
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (error) {
      console.error("Upload error:", error);
      setAlertmsg("Server error. Please try again.");
      setVariant("danger");
      setIfJdUploadResponse(true);
      setTimeout(() => window.location.reload(), 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>

      {role === "candidate" ? (
        <Candidatenavbar />
      ) : role === "recruiter" ? (
        <Recruiternavbar />
      ) : role === "company" ? (
        <Companynavbar />
      ) : (
        <Candidatenavbar />
      )}

      <ToastNotification
        show={ifJdUploadResponse || ifResumeUploadResponse}
        onClose={() => {
          setIfJdUploadResponse(false);
          setIfResumeUploadResponse(false);
          setAlertmsg("");
          setVariant("");
        }}
        message={alertmsg}
        variant={variant}
      />
      <div className="candidate-otp-page">
        <div className="candidate-otp-card">
          <h1 className="candidate-otp-title">
            {role === "candidate" ? "Upload Your Resume" : "Upload JD File"}
          </h1>
          <p className="candidate-otp-subtitle">
            {role === "candidate"
              ? "Drag & drop your resume or click to select (PDF, DOC, DOCX)"
              : "Drag & drop your JD or click to select (PDF, DOC, DOCX)"}
          </p>

          <div
            {...getRootProps()}
            className="candidate-otp-input"
            style={{ cursor: "pointer" }}
          >
            <input {...getInputProps()} />
            {isDragActive ? (
              <p style={{ margin: 0 }}>Drop the file here...</p>
            ) : (
              <div style={{ margin: 0 }}>
                {selectedFile ? (
                  <div style={{
                    display: 'flex', alignItems: 'center', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 16px',
                    width: '100%', maxWidth: '400px', margin: '0 auto', justifyContent: 'space-between', border: '1px solid #ddd',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
                  }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', overflow: 'hidden' }}>
                      <div style={{
                        backgroundColor: '#ff4b4b', borderRadius: '10px', minWidth: '42px', height: '42px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
                      }}>
                        <LuFile size={22} />
                      </div>
                      <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <span style={{ color: '#333', fontWeight: 'bold', fontSize: '15px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {selectedFile.name}
                        </span>
                        <span style={{ color: '#777', fontSize: '13px', marginTop: '2px', textTransform: 'uppercase' }}>
                          {selectedFile.name.split('.').pop() || 'FILE'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                      disabled={loading}
                      style={{
                        background: '#f0f0f0', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', color: '#555',
                        padding: 0, width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                      }}
                      title="Remove file"
                    >
                      ✖
                    </button>
                  </div>
                ) : (
                  "Click or drag file here"
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleUpload}
            className="candidate-otp-btn"
            disabled={!selectedFile || loading}
          >
            {loading ? loadingWidget() : (role === "candidate" ? "Upload Resume" : "Upload JD")}
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default DropFiles;
