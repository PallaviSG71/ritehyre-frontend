import Navbar from '../components/Navbar';
import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

const RecruiterVerifyOTP = () => {
  const [OTP, setOTP] = useState("");
  const [message, setMessage] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [isVerified, setIsVerified] = useState(false); // track if OTP is verified
  const [loading, setLoading] = useState(false); // disable button while verifying
  const [ifVerifySmsOtpResponse, setIfVerifySmsOtpResponse] = useState(false);

  const navigate = useNavigate();

  // Verify OTP function
  const verifyOTP = async () => {
    if (OTP.length !== 6) {
      setMessage("Enter a valid 6-digit OTP.");
      return;
    }

    const phone_number = sessionStorage.getItem('recruiterphonenumber');
    if (!phone_number) {
      setMessage("Phone number missing. Go back and re-enter.");
      return;
    }

    setLoading(true);
    setMessage("");
    setAlertMessage("");

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_BASE_URL || 'http://127.0.0.1:8000'}/ritehyre/recruitersverifysmsotp/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ otp: OTP, phone_number }),
        }
      );

      console.log("Response status:", response.status);

      const text = await response.text();
      console.log("Response body:", text);

      if (!response.ok) {
        throw new Error("Server error");
      }

      const data = JSON.parse(text);

      if (data.successmsg) {
        setAlertMessage(data.successmsg);
        setVariant('success');
        setIsVerified(true); // enable Next button
        setIfVerifySmsOtpResponse(true);
      } else if (data.errmsg) {
        setAlertMessage(data.errmsg);
        setVariant('danger');
        setIsVerified(false);
        setIfVerifySmsOtpResponse(true);
      }

    } catch (error) {
      console.error("Verification error:", error);
      setAlertMessage("Error verifying OTP. Please try again.");
      setVariant('danger');
      setIsVerified(false);
      setIfVerifySmsOtpResponse(true);
    } finally {
      setLoading(false);
    }
  };

  // Navigate to next step
  const handleNext = () => {
    if (isVerified) {
      navigate('/recruiteremailregister');
    } else {
      setMessage("Please verify OTP before proceeding.");
    }
  };

  return (
    <>
      <Navbar />

      <ToastNotification
        show={ifVerifySmsOtpResponse}
        onClose={() => {
          setIfVerifySmsOtpResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="otp-page">
        <div className="otp-card">
          <h1 className="otp-title">Verify OTP</h1>
          <p className="otp-subtitle">Enter the OTP sent to your mobile number</p>

          <input
            type="text"
            placeholder="Enter OTP"
            value={OTP}
            maxLength={6}
            onChange={(e) => setOTP(e.target.value.replace(/\D/g, ''))}
            className="otp-input"
          />

          {message && <p className="otp-error">{message}</p>}

          <button
            onClick={verifyOTP}
            className="otp-btn"
            disabled={loading || OTP.length !== 6}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

          <button
            onClick={handleNext}
            className="otp-next-btn"
            disabled={!isVerified}
          >
            Next
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default RecruiterVerifyOTP;
