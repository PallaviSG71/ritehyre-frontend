import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Candidatenavbar from '../components/candidatenavbar';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Spinner from 'react-bootstrap/Spinner';
import { useNavigate, useLocation } from 'react-router-dom';
import Footer from '../components/footer';
import TrackUserHistory from '../components/trackuserhistory';
import ToastNotification from "../components/ToastNotification";
import { LuSparkles, LuFile, LuBan } from 'react-icons/lu';
import '../Candidate.css';

function FileUploader() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [alertMessage, setAlertmsg] = useState('');
  const [variant, setVariant] = useState('');
  const [buttontext, setbuttontext] = useState('');
  const [loading, setLoading] = useState(false); // ✅ loading state
  const [tokens, setTokens] = useState(100); // Default to 100
  const [fetchingTokens, setFetchingTokens] = useState(true);
  const [ifResumeUploadResponse, setIfResumeUploadResponse] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  /* ================= BUTTON TEXT ================= */
  useEffect(() => {
    if ('authtoken' in sessionStorage) {
      setbuttontext('Go to home');

      // Fetch tokens to check balance
      const fetchTokens = async () => {
        try {
          const response = await fetch(`http://127.0.0.1:8000/ritehyre/candidateprofile/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
            },
            body: JSON.stringify({ candidateid: sessionStorage.getItem('id') })
          });
          const data = await response.json();
          if (data.tokens !== undefined) {
            setTokens(data.tokens);
          }
        } catch (error) {
          console.error("Error fetching tokens:", error);
        } finally {
          setFetchingTokens(false);
        }
      };
      fetchTokens();
    } else {
      setbuttontext('Next');
      setFetchingTokens(false);
    }
  }, []);

  /* ================= FILE CHANGE ================= */
  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  /* ================= UPLOAD ================= */
  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadStatus('Please select a file.');
      return;
    }

    setLoading(true); // ✅ show loading spinner
    setAlertmsg('');
    setUploadStatus('');

    const formData = new FormData();
    formData.append('selectedfile', selectedFile);
    formData.append('filemname', selectedFile.name);
    formData.append('filetype', selectedFile.type);
    formData.append('id', sessionStorage.getItem('id'));
    formData.append('event', 'resume_upload');

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/ritehyre/resumeupload/',
        {
          method: 'POST',
          body: formData,
        }
      );

      const responseData = await response.json();
      setLoading(false); // ✅ hide loading spinner

      if (response.ok) {
        setVariant('success');
        setAlertmsg(responseData.successmsg || 'Resume uploaded successfully.');

        if ('data' in responseData && 'null_fields' in responseData) {
          // Store extracted data in sessionStorage so datadisplay.js can read it
          sessionStorage.setItem(
            'extracted_resume',
            JSON.stringify(responseData.data)
          );
          sessionStorage.setItem(
            'nullfields',
            JSON.stringify(responseData.null_fields)
          );
          setTimeout(() => {
            navigate('/datadisplay');
          }, 1000);
        } else {
          sessionStorage.setItem('candidateresume', selectedFile.name);
          setTimeout(() => {
            navigate('/aadhaar');
          }, 1000);
        }
      } else {
        setVariant('danger');
        setAlertmsg(responseData.errmsg || 'Upload failed. Please try again.');
        setIfResumeUploadResponse(true);
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (error) {
      setLoading(false); // ✅ hide spinner on error
      setVariant('danger');
      setAlertmsg('Server error while uploading resume.');
      setIfResumeUploadResponse(true);
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  /* ================= NEXT / HOME ================= */
  const handleClick = () => {
    if ('authtoken' in sessionStorage) {
      navigate('/homepage');
    } else {
      navigate('/aadhaar');
    }
  };

  return (
    <>
      {(sessionStorage.getItem('type') === 'candidate' || sessionStorage.getItem('role') === 'candidate') ? (
        <Candidatenavbar />
      ) : (
        <Navbar />
      )}

      <ToastNotification
        show={ifResumeUploadResponse}
        onClose={() => {
          setIfResumeUploadResponse(false);
          setAlertmsg("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />
      <div className="candidate-otp-page">
        <div className="candidate-otp-card">
          <h1 className="candidate-otp-title">Upload Your Resume</h1>
          <p className="candidate-otp-subtitle">
            Upload your resume and let AI extract your profile, skills & experience automatically.
          </p>

          <div style={{ marginBottom: '15px' }}>
            {!selectedFile ? (
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx"
                className="candidate-otp-input"
                disabled={loading}
                id="resume-file-input"
                style={{ margin: 0, width: '100%' }}
              />
            ) : (
              <div style={{
                display: 'flex', alignItems: 'center', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 16px',
                width: '100%', justifyContent: 'space-between', border: '1px solid #ddd',
                boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
              }}>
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
                  onClick={() => setSelectedFile(null)}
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
            disabled={!selectedFile || loading || (tokens < 6 && (sessionStorage.getItem('type') === 'candidate' || sessionStorage.getItem('role') === 'candidate'))}
            className={`candidate-otp-next-btn btn-ai-hover ${(tokens < 6 && (sessionStorage.getItem('type') === 'candidate' || sessionStorage.getItem('role') === 'candidate')) ? 'insufficient-balance' : ''}`}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                />{' '}
                AI is reading your resume...
              </>
            ) : (tokens < 6 && (sessionStorage.getItem('type') === 'candidate' || sessionStorage.getItem('role') === 'candidate')) ? (
              <>
                <LuBan size={16} style={{ marginRight: '6px' }} />
                Insufficient Balance (Min 6)
              </>
            ) : (
              <>
                <LuSparkles size={16} style={{ marginRight: '6px' }} />
                Upload & Analyze with AI
              </>
            )}
          </button>

          {uploadStatus && <p>{uploadStatus}</p>}

          <span style={{ fontSize: '0.75rem', color: '#6c757d', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '8px' }}>
            <LuSparkles size={14} /> Powered by AI — your resume is parsed intelligently
          </span>

          <Button
            onClick={handleClick}
            className="candidate-otp-next-btn"
            disabled={loading} // disable navigation while uploading
          >
            {buttontext}
          </Button>
        </div>
      </div>

      <Footer />
      <TrackUserHistory
        type={sessionStorage.getItem('type') || sessionStorage.getItem('role')}
        id={sessionStorage.getItem('id')}
        pathname={location.pathname}
        event="login"
      />
    </>
  );
}

export default FileUploader;
