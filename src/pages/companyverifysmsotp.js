import Navbar from '../components/Navbar';
import { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

const CompanyVerifyOTP = () => {
  const [OTP, setOTP] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifVerifySmsOtpResponse, setIfVerifySmsOtpResponse] = useState(false);
  const companyPhone = sessionStorage.getItem('companyphonenumber');

  const navigate = useNavigate();

  const verifyOTP = async () => {
    if (OTP.length === 0) {
      setAlertMessage("Please enter the OTP.");
      setVariant('warning');
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/ritehyre/companyverifysmsotp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: OTP, phonenumber: companyPhone }),
      });
      const data = await response.json();
      window.scrollTo(0, 0);

      if (data.successmsg) {
        setAlertMessage(data.successmsg);
        setVariant('success');
        setIfVerifySmsOtpResponse(true);
      } else if (data.alertmsg) {
        setAlertMessage(data.alertmsg);
        setVariant('warning');
        setIfVerifySmsOtpResponse(true);
      } else if (data.errmsg) {
        setAlertMessage(data.errmsg);
        setVariant('danger');
        setIfVerifySmsOtpResponse(true);
      }
    } catch (error) {
      console.log(error);
      setAlertMessage("Error verifying OTP.");
      setVariant('danger');
      setIfVerifySmsOtpResponse(true);
    }
  };

  const handleNext = () => {
    navigate('/companyemailotp');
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
          <p className="otp-subtitle">Enter the OTP sent to your phone number</p>

          <input
            type="text"
            placeholder="Enter OTP"
            value={OTP}
            onChange={(e) => setOTP(e.target.value.replace(/\D/g, '').slice(0, 6))} // only numbers, max 6 digits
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

export default CompanyVerifyOTP;
