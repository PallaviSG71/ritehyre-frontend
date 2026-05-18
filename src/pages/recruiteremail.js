import Navbar from '../components/Navbar';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';

function RecruiterEmailOTP() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);

  const navigate = useNavigate();

  // ✅ Email validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // ✅ Send Email OTP
  const sendEmail = async () => {
    const phonenumber = sessionStorage.getItem('recruiterphonenumber');
    if (!phonenumber) {
      setMessage("Recruiter phone number not found in session.");
      setAlertMessage('');
      setVariant('danger');
      return;
    }

    if (!email.trim()) {
      setMessage("Please enter email address.");
      setAlertMessage('');
      setVariant('danger');
      return;
    }

    if (!isValidEmail(email)) {
      setMessage("Please enter a valid email address.");
      setAlertMessage('');
      setVariant('danger');
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/recruiteremailotp/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, phonenumber }),
        }
      );

      const data = await response.json();

      if (data.otp) {
        setAlertMessage("Your OTP is : " + data.otp);
        setVariant('success');
        setMessage('');
        setIfResponse(true);
      } else {
        setMessage(data.error || "Failed to send OTP.");
        setAlertMessage('');
        setVariant('danger');
        setIfResponse(true);
      }

    } catch (error) {
      setMessage("Error sending email.");
      setAlertMessage('');
      setVariant('danger');
      setIfResponse(true);
    }
  };

  // ✅ Next button
  const handleNext = () => {
    if (!email.trim()) {
      setMessage("Please enter email before proceeding.");
      return;
    }
    if (!isValidEmail(email)) {
      setMessage("Please enter a valid email before proceeding.");
      return;
    }
    sessionStorage.setItem('recruiteremail', email);
    navigate('/recruiterverifyemailotp');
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
          <h1 className="otp-title">Email Verification</h1>
          <p className="otp-subtitle">Enter your email address</p>

          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="otp-input"
            required
          />

          <button
            onClick={sendEmail}
            className="otp-btn"
            disabled={!email || !isValidEmail(email)}
            style={{ opacity: !email || !isValidEmail(email) ? 0.6 : 1 }}
          >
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

export default RecruiterEmailOTP;
