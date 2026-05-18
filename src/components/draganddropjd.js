import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import Recruiternavbar from "./recruiternavbar";
import Companynavbar from "./companynavbar";
import { Alert, Card, Spinner } from "react-bootstrap";
import Footer from "./footer";
import { useNavigate } from "react-router-dom";
import { LuFile } from "react-icons/lu";

function DropFilesJD() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [alertmsg, setAlertmsg] = useState("");
  const [variant, setVariant] = useState("");
  const [extractedJD, setExtractedJD] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
      setExtractedJD(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("selectedfile", selectedFile);
    formData.append("filemname", selectedFile.name);
    formData.append("filetype", selectedFile.type);
    formData.append("id", sessionStorage.getItem("id"));
    formData.append("client_type", sessionStorage.getItem("type"));

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/jdupload/", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      console.log("Full response from server:", data);

      if (data.successmsg) {
        setAlertmsg(data.successmsg);
        setVariant("success");
        setExtractedJD(data.data || {});

        const reader = new FileReader();
        reader.onload = (e) => {
          const fileDataURL = e.target.result;
          navigate("/draganddropmultiplefiles", {
            state: { fileDataURL, fileName: selectedFile.name },
          });
        };
        reader.readAsDataURL(selectedFile);
      } else if (data.alertmsg || data.errmsg) {
        setAlertmsg(data.alertmsg || data.errmsg);
        setVariant("warning");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setAlertmsg("Something went wrong. Please try again.");
      setVariant("danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {sessionStorage.getItem("role") === "recruiter" ? (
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
          <h2 className="text-center mb-3">Upload JD File</h2>

          {alertmsg && <Alert variant={variant}>{alertmsg}</Alert>}

          <Card
            className="mx-auto p-4 text-center"
            style={{
              maxWidth: "600px",
              borderRadius: "18px",
              boxShadow: "0 6px 18px rgba(0,0,0,0.1)",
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
                <p><strong>Drop the JD file here...</strong></p>
              ) : (
                <>
                  <p className="mb-1">
                    Drag & drop your JD file here, or click to browse
                  </p>
                  <small className="text-muted">
                    Accepted formats: PDF, DOCX, TXT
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
              )}
            </div>


            <button
              onClick={handleUpload}
              className="otp-next-btn mt-4"
              disabled={!selectedFile || loading}
            >
              {loading ? (
                <>
                  <Spinner
                    animation="border"
                    size="sm"
                    className="me-2"
                  />
                  Uploading...
                </>
              ) : (
                "Upload File"
              )}
            </button>
          </Card>

          {extractedJD && (
            <Card
              className="mx-auto mt-4 p-3"
              style={{
                maxWidth: "600px",
                borderRadius: "14px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            >
              <h5 className="text-center mb-3">
                Extracted JD Details
              </h5>
              <pre
                style={{
                  textAlign: "left",
                  whiteSpace: "pre-wrap",
                  wordWrap: "break-word",
                }}
              >
                {JSON.stringify(extractedJD, null, 2)}
              </pre>
            </Card>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default DropFilesJD;
