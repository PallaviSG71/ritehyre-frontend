import Navbar from '../components/Navbar';
import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import ToastNotification from "../components/ToastNotification";
import Footer from '../components/footer';
import Alert from 'react-bootstrap/Alert';

const CompanyEmailOTP = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifEmailOtpResponse, setIfEmailOtpResponse] = useState(false);
  const [ifCompanyEmailOtpResponse, setIfCompanyEmailOtpResponse] = useState(false);
  const phoneNumber = sessionStorage.getItem('companyphonenumber');

  const navigate = useNavigate();

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setMessage('');
  }

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = (e.clipboardData || window.clipboardData).getData('text');
    setEmail(pastedData);
    setMessage('');
  }

  const sendEmail = async () => {
    if (!email) {
      setMessage("Please enter an email address.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/companyemailotp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, phone_number: phoneNumber }),
      });

      const data = await response.json();

      const otp = data.otp ?? data;

      setAlertMessage(`Your OTP is: ${otp}`);
      setVariant('success');
      setIfEmailOtpResponse(true);
      sessionStorage.setItem('companyemail', email);

    } catch (error) {
      setMessage("Error sending email. Please try again.");
      setVariant('danger');
      setIfEmailOtpResponse(true);
    }
  }

  const handleNext = () => {
    if (!email) {
      setMessage("Please enter a valid email address before proceeding.");
      return;
    }
    sessionStorage.setItem('companyemail', email);
    navigate('/companyverifyemailotp');
  }

  return (
    <>
      <Navbar />

      {ifEmailOtpResponse && (
        <ToastNotification
          show={ifEmailOtpResponse}
          onClose={() => {
            setIfEmailOtpResponse(false);
            setAlertMessage("");
            setVariant("");
          }}
          message={alertMessage}
          variant={variant}
        />
      )}
      <ToastNotification
        show={ifCompanyEmailOtpResponse}
        onClose={() => {
          setIfCompanyEmailOtpResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="otp-page">
        <div className="otp-card">
          <h1 className="otp-title">Email Verification</h1>
          <p className="otp-subtitle">Enter your email address</p>

          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={handleEmailChange}
            onPaste={handlePaste}
            className="otp-input"
            required
          />

          {message && <p className="otp-error">{message}</p>}

          <button onClick={sendEmail} className="otp-btn">
            Send OTP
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

export default CompanyEmailOTP;
