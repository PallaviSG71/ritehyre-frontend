import Navbar from '../components/Navbar';
import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

const Companysmsotp = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifCompanySmsOtpResponse, setIfCompanySmsOtpResponse] = useState(false);

  const navigate = useNavigate();

  // Handle input change and validation
  const checkPhoneNumber = (e) => {
    const numericValue = e.target.value.replace(/\D/g, '').slice(0, 10); // only digits, max 10
    setPhoneNumber(numericValue);
    setMessage('');
  }

  // Handle pasting into input
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(pastedData);
    setMessage('');
  }

  // Send OTP to server
  const sendPhoneNumber = async () => {
    if (phoneNumber.length !== 10) {
      setMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/companyotp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      const data = await response.json();

      // Fix for undefined: use data.otp if exists, else use data directly
      const otp = data.otp ?? data;

      setAlertMessage(`Your OTP is: ${otp}`);
      setVariant('success');
      setIfCompanySmsOtpResponse(true);
      sessionStorage.setItem('companyphonenumber', phoneNumber);

    } catch (error) {
      console.error(error);
      setMessage("Error sending phone number. Please try again.");
      setVariant('danger');
      setIfCompanySmsOtpResponse(true);
    }
  }

  // Navigate to verify page
  const handleNext = () => {
    if (phoneNumber.length === 10) {
      sessionStorage.setItem('companyphonenumber', phoneNumber);
      navigate('/companyverifysmsotp');
    } else {
      setMessage("Please enter a valid 10-digit phone number before proceeding.");
    }
  }

  return (
    <>
      <Navbar />

      <ToastNotification
        show={ifCompanySmsOtpResponse}
        onClose={() => {
          setIfCompanySmsOtpResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="otp-page">
        <div className="otp-card">
          <h1 className="otp-title">Send OTP</h1>
          <p className="otp-subtitle">Enter Mobile Number</p>

          <input
            type="tel"
            placeholder="Enter phone number"
            inputMode="numeric"
            pattern="[0-9]*"
            value={phoneNumber}
            onChange={checkPhoneNumber}
            onPaste={handlePaste}
            className="otp-input"
            required
          />

          {message && <p className="otp-error">{message}</p>}

          <button onClick={sendPhoneNumber} className="otp-btn">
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

export default Companysmsotp;
