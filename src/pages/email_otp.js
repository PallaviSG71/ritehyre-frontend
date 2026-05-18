import Navbar from '../components/Navbar';
import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

const EmailverifyOTP = () => {
  const [otp, setOtp] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);

  const verifyEmailOTP = async () => {
    if (otp.length !== 6) {
      setAlertMessage("Please enter a valid 6-digit OTP.");
      setVariant('warning');
      setIfResponse(true);
      return;
    }

    try {
      const email = sessionStorage.getItem('candidateemail');

      const response = await fetch("http://127.0.0.1:8000/ritehyre/emailverifyotp/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ otp: otp, email: email, phonenumber: sessionStorage.getItem('candidatephonenumber') }),
      });

      const responseData = await response.json();
      window.scrollTo(0, 0);

      if (responseData.successmsg) {
        setAlertMessage(responseData.successmsg);
        setVariant('success');
        setIfResponse(true);
      } else if (responseData.alertmsg) {
        setAlertMessage(responseData.alertmsg);
        setVariant('warning');
        setIfResponse(true);
      } else if (responseData.errmsg) {
        setAlertMessage(responseData.errmsg);
        setVariant('danger');
        setIfResponse(true);
      }

    } catch (error) {
      setAlertMessage("Server error. Please try again later.");
      setVariant('danger');
      setIfResponse(true);
    }
  };

  const navigate = useNavigate();
  const handleNext = () => {
    navigate('/resumeupload');
  };

  return (
    <>
      <Navbar />

      <ToastNotification
        show={ifResponse}
        onClose={() => {
          setIfResponse(false);
          setVariant("");
          setAlertMessage("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="otp-page">
        <div className="otp-card">
          <h1 className="otp-title">Verify OTP</h1>
          <p className="otp-subtitle">Enter the OTP sent to your email</p>

          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="otp-input"
          />

          <button onClick={verifyEmailOTP} className="otp-btn">
            Verify OTP
          </button>

          <button onClick={handleNext} className="otp-next-btn">
            Next
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default EmailverifyOTP;
