import Navbar from '../components/Navbar';
import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

const RecruiterphnoRegister = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);

  const navigate = useNavigate();

  // Handle input change
  const checkPhoneNumber = (event) => {
    let inputValue = event.target.value;
    let numericValue = inputValue.replace(/\D/g, '').slice(0, 10); // Only digits, max 10
    setPhoneNumber(numericValue);

    if (numericValue.length > 10) {
      setMessage("Phone number too long.");
    } else if (numericValue.length < 10 && numericValue.length > 0) {
      setMessage("Phone number must be 10 digits.");
    } else {
      setMessage("");
    }
  }

  // Handle pasting into the input
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = (e.clipboardData || window.clipboardData).getData('text');
    const numericData = pastedData.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(numericData);
    setMessage(numericData.length < 10 ? "Phone number must be 10 digits." : "");
  }

  // Send OTP request
  const sendPhoneNumber = async () => {
    if (phoneNumber.length !== 10) {
      setMessage("Enter a valid 10-digit phone number.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/recruiterotp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      if (data.otp) {
        setAlertMessage("Your OTP is: " + data.otp);
        setVariant('success');
        setIfResponse(true);
      } else if (data.errmsg) {
        setAlertMessage(data.errmsg);
        setVariant('danger');
        setIfResponse(true);
      }

    } catch (error) {
      console.error(error);
      setAlertMessage("Error sending OTP. Please try again.");
      setVariant('danger');
      setIfResponse(true);
    }
  };

  // Navigate to OTP verification
  const handleClick = () => {
    if (phoneNumber.length !== 10) return;
    sessionStorage.setItem('type', 'recruiter');
    sessionStorage.setItem('id', phoneNumber);
    sessionStorage.setItem('recruiterphonenumber', phoneNumber);
    navigate('/recruiterverifyphnootp');
  }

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

          <button onClick={sendPhoneNumber} className="otp-btn">Send OTP</button>
          <button
            onClick={handleClick}
            className="otp-next-btn"
            disabled={phoneNumber.length !== 10}
          >
            Next
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default RecruiterphnoRegister;
