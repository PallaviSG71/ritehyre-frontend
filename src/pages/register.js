import Navbar from '../components/Navbar';
import React, { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

const Register = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);

  const checkPhoneNumber = (event) => {
    const inputValue = event.target.value;
    const numericValue = inputValue.replace(/\D/g, '');
    const truncatedValue = numericValue.slice(0, 10);
    setPhoneNumber(truncatedValue);

    if (numericValue.length > 10) {
      setMessage("Phone number must be 10 digits.");
    } else if (numericValue.length > 0 && numericValue.length < 10) {
      setMessage("Phone number must be 10 digits.");
    } else {
      setMessage("");
    }
  };

  const sendPhoneNumber = async () => {
    if (!phoneNumber || phoneNumber.length !== 10) {
      setMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/sendotp/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      const data = await response.json();
      setAlertMessage("Your OTP is : " + data);
      setVariant('success');
      setIfResponse(true);
    } catch (error) {
      setMessage("Error sending phone number.");
    }
  };

  const navigate = useNavigate();
  const handleClick = () => {
    navigate('/loginotp');
    sessionStorage.setItem('type', 'candidate');
    sessionStorage.setItem('id', phoneNumber);
    sessionStorage.setItem('candidatephonenumber', phoneNumber);
  };

  const handlePaste = (e) => {
    const pastedData = (e.clipboardData || window.clipboardData).getData('text');
    const validPastedData = pastedData.replace(/[^0-9]/g, '').slice(0, 10);
    setPhoneNumber(validPastedData);
    setMessage('');

    if (validPastedData.length > 0 && validPastedData.length < 10) {
      setMessage("Phone number must be 10 digits.");
    } else if (validPastedData.length === 0) {
      setMessage("Please enter phone number.");
    }
    e.preventDefault();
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

          <button onClick={handleClick} className="otp-next-btn">
            Next
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Register;
