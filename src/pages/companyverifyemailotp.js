import Navbar from '../components/Navbar';
import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import ToastNotification from "../components/ToastNotification";
import '../App.css';
import Footer from '../components/footer';
import Alert from 'react-bootstrap/Alert';

const CompanyEmailverifyOTP = () => {
  const [OTP, setOTP] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifVerifySmsOtpResponse, setIfVerifySmsOtpResponse] = useState(false);

  const navigate = useNavigate();
  const email = sessionStorage.getItem('companyemail');
  const phoneNumber = sessionStorage.getItem('companyphonenumber');

  // Handle OTP input change
  const handleOTPChange = (e) => {
    const numericValue = e.target.value.replace(/\D/g, '').slice(0, 6); // Only numbers, max 6 digits
    setOTP(numericValue);
  }

  // Send OTP verification request
  const verifyOTP = async () => {
    if (!OTP) {
      setAlertMessage("Please enter the OTP.");
      setVariant('warning');
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/verifycompanyemailotp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: OTP, email, phone_number: phoneNumber }),
      });

      const data = await response.json();
      window.scrollTo(0, 0);

      if (data.errmsg) {
        setAlertMessage(data.errmsg);
        setVariant('danger');
        setIfVerifySmsOtpResponse(true);
      } else if (data.alertmsg) {
        setAlertMessage(data.alertmsg);
        setVariant('warning');
        setIfVerifySmsOtpResponse(true);
      } else if (data.successmsg) {
        setAlertMessage(data.successmsg);
        setVariant('success');
        setIfVerifySmsOtpResponse(true);
      }

    } catch (error) {
      console.error(error);
      setAlertMessage("Error verifying OTP.");
      setVariant('danger');
      setIfVerifySmsOtpResponse(true);
    }
  }

  // Navigate to registration page
  const handleNext = () => {
    navigate('/companyregister');
  }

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
          <p className="otp-subtitle">Enter the OTP sent to your email</p>

          <input
            type="text"
            placeholder="Enter OTP"
            value={OTP}
            onChange={handleOTPChange}
            className="otp-input"
          />

          <button onClick={verifyOTP} className="otp-btn">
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
}

export default CompanyEmailverifyOTP;
