import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import Recruiternavbar from "./recruiternavbar";
import Companynavbar from "./companynavbar";
import { Card, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Footer from "./footer";
import { LuFile } from "react-icons/lu";

function DropFilesCriteriaSheet() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1
  });

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      const fileDataURL = e.target.result;
      navigate("/draganddropmultiplefiles", {
        state: { fileDataURL, fileName: selectedFile.name },
      });
      setLoading(false);
    };
    reader.readAsDataURL(selectedFile);
  };

  return (
    <>
      {sessionStorage.getItem("type") === "recruiter" ? (
        <Recruiternavbar />
      ) : (
        <Companynavbar />
      )}

      <div
        style={{
          backgroundColor: "#f2f4f7",
          minHeight: "100vh",
          paddingTop: "30px",
          paddingBottom: "50px",
        }}
      >
        <div className="container">
          <h2 className="text-center mb-3">Upload Criteria Sheet</h2>

          <Card
            className="mx-auto p-4 text-center"
            style={{
              maxWidth: "600px",
              borderRadius: "18px",
              boxShadow: "0 6px 18px rgba(0,0,0,0.1)",
              border: "none"
            }}
          >
            <div
              {...getRootProps()}
              style={{
                border: "2px dashed #adb5bd",
                borderRadius: "14px",
                padding: "40px",
                backgroundColor: "#f8f9fa",
                cursor: "pointer",
                transition: "0.3s",
              }}
            >
              <input {...getInputProps()} />
              {isDragActive ? (
                <p><strong>Drop the Criteria Sheet here...</strong></p>
              ) : (
                <>
                  <p className="mb-1">
                    Drag & drop your Criteria Sheet file here, or click to browse
                  </p>
                  <small className="text-muted">
                    Accepted formats: .xlsx, .xls
                  </small>
                </>
              )}

              {selectedFile && (
                <div style={{
                  display: 'flex', alignItems: 'center', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 16px',
                  width: '100%', maxWidth: '400px', margin: '20px auto 0 auto', justifyContent: 'space-between', border: '1px solid #ddd',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
                }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', overflow: 'hidden' }}>
                    <div style={{
                      backgroundColor: '#10b981', borderRadius: '10px', minWidth: '42px', height: '42px',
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
                    style={{
                      background: '#f0f0f0', border: 'none', cursor: 'pointer', color: '#555',
                      padding: 0, width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}
                    title="Remove file"
                  >
                    ✖
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleUpload}
              className="otp-next-btn mt-4"
              disabled={!selectedFile || loading}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "30px",
                border: "none",
                backgroundColor: "#19183B",
                color: "white",
                fontWeight: "600",
                cursor: selectedFile && !loading ? "pointer" : "not-allowed",
              }}
            >
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Uploading...
                </>
              ) : (
                "Upload File"
              )}
            </button>
          </Card>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default DropFilesCriteriaSheet;