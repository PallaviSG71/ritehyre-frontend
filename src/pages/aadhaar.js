import React, { useState } from 'react';
import Navbar from "../components/Navbar";
import Candidatenavbar from "../components/candidatenavbar";
import { useNavigate, useLocation } from "react-router-dom";
import Footer from "../components/footer";
import TrackUserHistory from "../components/trackuserhistory";
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';
import '../App.css';

function Aadhaar() {
  const [aadhaar, setAadhaar] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [isAadhaarVerified, setIsAadhaarVerified] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 12);
    const formatted = cleaned.replace(/(\d{4})/g, '$1 ').trim();
    setAadhaar(formatted);
  };

  const verifyAadhaar = () => {
    if (aadhaar.replace(/\s/g, '').length !== 12) {
      setAlertMessage('Please enter a valid 12-digit Aadhaar number.');
      setVariant('warning');
      setIsAadhaarVerified(true);
      return;
    }
    setAlertMessage('Aadhaar verified successfully.');
    setVariant('success');
    setIsAadhaarVerified(true);
  };

  const handleNext = () => {
    navigate('/personalinfo');
  };

  return (
    <>
      {(sessionStorage.getItem('type') === 'candidate' || sessionStorage.getItem('role') === 'candidate')
        ? <Candidatenavbar />
        : <Navbar />}

      <ToastNotification
        show={isAadhaarVerified}
        onClose={() => {
          setIsAadhaarVerified(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="otp-page">
        <div className="otp-card">
          <h1 className="aadhar-otp-title" style={{ fontSize: '38px' }}>Aadhaar Verification</h1>
          <p className="otp-subtitle">
            Enter your 12-digit Aadhaar number to continue
          </p>

          <input
            type="text"
            placeholder="XXXX XXXX XXXX"
            value={aadhaar}
            onChange={handleInputChange}
            inputMode="numeric"
            className="otp-input"
          />

          <button className="otp-next-btn" variant="outline-primary" onClick={verifyAadhaar}>
            Verify Aadhaar
          </button>

          <button className="otp-next-btn" variant="success" onClick={handleNext}>
            Next
          </button>

          <button
            className="otp-next-btn"
            variant="outline-secondary"
            onClick={() => navigate('/personalinfo')}
          >
            Skip for now
          </button>
        </div>
      </div>

      <Footer />

      <TrackUserHistory
        type={sessionStorage.getItem('type') || sessionStorage.getItem('role')}
        id={sessionStorage.getItem('id')}
        pathname={location.pathname}
        event="aadhaar"
      />
    </>
  );
}

export default Aadhaar;
