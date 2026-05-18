import Navbar from '../components/Navbar';
import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

const LoginOTP = () => {
  const [OTP, setOTP] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);

  const verifyOTP = async () => {
    if (!OTP || OTP.length !== 6) {
      setAlertMessage("Please enter a valid 6-digit OTP.");
      setVariant('warning');
      setIfResponse(true);
      return;
    }

    try {
      const phoneNumber = sessionStorage.getItem('candidatephonenumber');

      const response = await fetch("http://127.0.0.1:8000/ritehyre/loginotp/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          otp: OTP,
          phonenumber: phoneNumber
        }),
      });

      const responseData = await response.json();
      window.scrollTo(0, 0);

      if (responseData.errmsg) {
        setAlertMessage(responseData.errmsg);
        setVariant('danger');
        setIfResponse(true);
      } else if (responseData.alertmsg) {
        setAlertMessage(responseData.alertmsg);
        setVariant('warning');
        setIfResponse(true);
      } else if (responseData.successmsg) {
        setAlertMessage(responseData.successmsg);
        setVariant('success');
        setIfResponse(true);
      }

    } catch (error) {
      setAlertMessage("Error verifying OTP.");
      setVariant('danger');
      setIfResponse(true);
    }
  };

  const navigate = useNavigate();
  const handleNext = () => {
    navigate('/email');
  };

  const handleOTPChange = (e) => {
    const numericValue = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOTP(numericValue);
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
          <h1 className="otp-title">Verify OTP</h1>
          <p className="otp-subtitle">Enter the OTP sent to your mobile</p>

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
};

export default LoginOTP;
