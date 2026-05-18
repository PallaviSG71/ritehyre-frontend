import Navbar from '../components/Navbar';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

function EmailOTP() {
  const [email, setEmail] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);

  const sendEmailOTP = async () => {
    if (!email || !email.includes('@')) {
      setAlertMessage("Please enter a valid email address.");
      setVariant('warning');
      setIfResponse(true);
      return;
    }

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000'}/ritehyre/emailotp/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phonenumber: sessionStorage.getItem('candidatephonenumber'),
          email: email
        }),
      });

      const responseData = await response.json();
      window.scrollTo(0, 0);

      if (responseData.errmsg) {
        setAlertMessage(responseData.errmsg);
        setVariant('danger');
        setIfResponse(true);
      } else if (responseData.otp) {
        setAlertMessage("Your OTP is : " + responseData.otp);
        setVariant('success');
        setIfResponse(true);
        sessionStorage.setItem('candidateemail', email);
      }

    } catch (error) {
      setAlertMessage("Error sending email OTP.");
      setVariant('danger');
      setIfResponse(true);
    }
  };

  const navigate = useNavigate();
  const handleNext = () => {
    navigate('/emailotp');
  };

  return (
    <>
      <Navbar />

      <ToastNotification
        show={ifResponse}
        onClose={() => setIfResponse(false)}
        message={alertMessage}
        variant={variant}
      />

      <div className="otp-page">
        <div className="otp-card">
          <h1 className="otp-title">Email Verification</h1>
          <p className="otp-subtitle">Enter Email Address</p>

          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="otp-input"
          />

          <button onClick={sendEmailOTP} className="otp-btn">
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

export default EmailOTP;
