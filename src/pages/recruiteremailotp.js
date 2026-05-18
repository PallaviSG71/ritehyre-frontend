import Navbar from '../components/Navbar';
import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";


const RecruiterEmailverifyOTP = () => {
  const [otp, setOtp] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const sendOTP = async () => {
    if (loading) return;

    if (!otp.trim()) {
      setAlertMessage("Please enter OTP");
      setVariant("warning");
      return;
    }

    const email = sessionStorage.getItem("recruiteremail");
    if (!email) {
      setAlertMessage("Email not found. Restart signup.");
      setVariant("danger");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/recruiteremailverifyotp/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ otp: otp.trim(), email }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setAlertMessage(data.msg || "OTP verified successfully");
        setVariant("success");
        setIfResponse(true);

        setTimeout(() => {
          navigate("/recruiterregister");
        }, 800);
      } else {
        setAlertMessage(data.errmsg || "OTP verification failed");
        setVariant("danger");
        setIfResponse(true);
      }

    } catch (error) {
      setAlertMessage("Server error. Try again later.");
      setVariant("danger");
      setIfResponse(true);
    } finally {
      setLoading(false);
    }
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
          <p className="otp-subtitle">
            Enter the OTP sent to your email
          </p>

          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
            }
            className="otp-input"
            disabled={loading}
          />

          <button
            type="button"
            onClick={sendOTP}
            disabled={loading}
            className="otp-btn"
            style={{ opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default RecruiterEmailverifyOTP;
