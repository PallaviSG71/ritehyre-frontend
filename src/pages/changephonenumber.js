import Candidatenavbar from "../components/candidatenavbar";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import { useState, useEffect } from "react";
import Footer from "../components/footer";
import { Form, Card, Button, Spinner } from "react-bootstrap";
import ToastNotification from "../components/ToastNotification";
import TrackUserHistory from "../components/trackuserhistory";
import { useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPhone, faShieldAlt } from '@fortawesome/free-solid-svg-icons';
import ConfirmationModal from "../components/ConfirmationModal";
import "./ChangePhoneNumber.css";

function ChangePhoneNumber() {
  const navigate = useNavigate();
  const [newPhoneNumber, setNewPhoneNumber] = useState("");
  const [oldPhoneNumber, setOldPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: Enter Number, 2: Verify OTP
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [ifChangePhoneNumberResponse, setIfChangePhoneNumberResponse] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const token = sessionStorage.getItem("authtoken");
    setAuthToken(token);
    if (token) {
      FetchUserProfile(token);
    }
  }, []);

  const FetchUserProfile = async (token) => {
    const userType = sessionStorage.getItem("type");
    const userId = sessionStorage.getItem("id");

    if (!userId || !token) return;

    let endpoint = "";
    let body = {};

    if (userType === "company") {
      endpoint = "http://127.0.0.1:8000/ritehyre/companyprofile/";
      body = { companyid: userId };
    } else if (userType === "recruiter") {
      endpoint = "http://127.0.0.1:8000/ritehyre/recruiter/profile/";
      body = { recruiterid: userId };
    } else if (userType === "candidate") {
      endpoint = "http://127.0.0.1:8000/ritehyre/candidateprofile/";
      body = { candidateid: userId };
    } else {
      return;
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Token " + token,
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const data = await response.json();
        // Backend returns:
        // Candidate: phone_no
        // Recruiter: phone_no
        // Company: phonenumber (mapped from phone_no)
        const phoneNumber = data.phone_no || data.phonenumber || data.phone || "";
        if (phoneNumber) {
          setOldPhoneNumber(phoneNumber);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const sendVerificationCode = async () => {
    if (!newPhoneNumber || newPhoneNumber.length !== 10) {
      setAlertMessage("Please enter a valid 10-digit phone number.");
      setVariant("danger");
      setIfChangePhoneNumberResponse(true);
      return;
    }
    if (newPhoneNumber === oldPhoneNumber) {
      setAlertMessage("New phone number must be different from the old one.");
      setVariant("danger");
      setIfChangePhoneNumberResponse(true);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/changeemailorpasswordorphno_sendverificationcode/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + authToken,
          },
          body: JSON.stringify({
            id: sessionStorage.getItem("id"),
            change_type: "phonenumber",
            type: sessionStorage.getItem("type"),
            client_phonenumber: oldPhoneNumber,
            client_email: sessionStorage.getItem("email") || sessionStorage.getItem("companyemail"),
            otp_sent_to: "phone_no"
          }),
        },
      );
      const responseData = await response.json();
      setIfChangePhoneNumberResponse(true);

      if (responseData.successmsg) {
        setStep(2);
        setAlertMessage(responseData.successmsg);
        setVariant("success");
      } else {
        setAlertMessage(responseData.errmsg || "Failed to send verification code.");
        setVariant("danger");
      }
    } catch (error) {
      setAlertMessage("An error occurred. Please try again.");
      setVariant("danger");
      setIfChangePhoneNumberResponse(true);
    } finally {
      setLoading(false);
    }
  };

  const AskPrompt = (e) => {
    e.preventDefault();
    if (!newPhoneNumber || newPhoneNumber.length !== 10) {
      setAlertMessage("Please enter a valid 10-digit phone number.");
      setVariant("danger");
      setIfChangePhoneNumberResponse(true);
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    setShowConfirmModal(false);
    sendVerificationCode();
  };

  const confirmChange = async () => {
    if (!otp) {
      setAlertMessage("Please enter the OTP.");
      setVariant("danger");
      setIfChangePhoneNumberResponse(true);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/changeemailorpasswordorphno_confirmation/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + authToken,
          },
          body: JSON.stringify({
            id: sessionStorage.getItem("id"),
            change_type: "phonenumber",
            type: sessionStorage.getItem("type"),
            oldphonenumber: oldPhoneNumber,
            newphonenumber: newPhoneNumber,
            otp: otp
          }),
        },
      );
      const responseData = await response.json();
      setIfChangePhoneNumberResponse(true);

      if (responseData.successmsg) {
        setAlertMessage(responseData.successmsg + " Redirecting to login...");
        setVariant("success");
        setTimeout(() => {
          sessionStorage.clear();
          navigate("/login");
        }, 3000);
      } else {
        setAlertMessage(responseData.errmsg || "Invalid OTP or request failed.");
        setVariant("danger");
      }
    } catch (error) {
      setAlertMessage("An error occurred during verification.");
      setVariant("danger");
      setIfChangePhoneNumberResponse(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {sessionStorage.getItem('type') === "company" ? (
        sessionStorage.getItem('companyusertype') === 'member' ? <CompanyMemberNavbar /> : <Companynavbar />
      ) : sessionStorage.getItem('type') === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? <RecruiterMemberNavbar /> : <Recruiternavbar />
      ) : (
        <Candidatenavbar />
      )}

      <ToastNotification
        show={ifChangePhoneNumberResponse}
        onClose={() => setIfChangePhoneNumberResponse(false)}
        message={alertMessage}
        variant={variant}
      />

      <ConfirmationModal 
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirm}
        title="Update Phone Number?"
        message="Are you sure you want to change your phone number? This will update your login credentials and you will be signed out."
        confirmText="Yes, Update"
        cancelText="Maybe Later"
        variant="primary"
      />

      <div className="change-phone-page">
        <Card className="change-phone-card">
          <div className="text-center mb-4">
            <FontAwesomeIcon icon={step === 1 ? faPhone : faShieldAlt} size="3x" style={{ color: '#19183B', marginBottom: '15px' }} />
            <h2 className="change-phone-title">{step === 1 ? "Update Phone Number" : "Verify OTP"}</h2>
            <p className="change-phone-subtitle">
              {step === 1 
                ? "Enter your new phone number to update your account credentials." 
                : `A verification code has been sent to ${oldPhoneNumber}.`}
            </p>
          </div>

          <div className="change-phone-form-content">
            {step === 1 ? (
              <>
                <div className="change-phone-input-group">
                  <label className="change-phone-label">Current Phone Number</label>
                  <Form.Control
                    className="change-phone-input"
                    value={oldPhoneNumber || "No number detected"}
                    type="text"
                    readOnly
                  />
                </div>

                <div className="change-phone-input-group">
                  <label className="change-phone-label">New Phone Number</label>
                  <Form.Control
                    className="change-phone-input"
                    placeholder="Enter 10-digit number"
                    onChange={(e) => setNewPhoneNumber(e.target.value)}
                    type="tel"
                    maxLength={10}
                    required
                  />
                  <Form.Text className="text-muted small px-1">
                    This will update your login identifier across the platform.
                  </Form.Text>
                </div>

                <button
                  className="change-phone-submit-btn"
                  onClick={AskPrompt}
                  disabled={loading || !newPhoneNumber}
                >
                  {loading ? <Spinner size="sm" /> : "Send Verification Code"}
                </button>
              </>
            ) : (
              <>
                <div className="change-phone-input-group">
                  <label className="change-phone-label">Enter Verification Code</label>
                  <Form.Control
                    className="change-phone-input"
                    placeholder="Enter OTP"
                    onChange={(e) => setOtp(e.target.value)}
                    type="text"
                    maxLength={6}
                    required
                  />
                </div>

                <button
                  className="change-phone-submit-btn"
                  onClick={confirmChange}
                  disabled={loading || !otp}
                >
                  {loading ? <Spinner size="sm" /> : "Verify & Update"}
                </button>

                <button
                  className="change-phone-cancel-btn text-muted"
                  onClick={() => setStep(1)}
                  disabled={loading}
                  style={{ background: 'transparent', border: 'none', textDecoration: 'underline' }}
                >
                  Change New Number
                </button>
              </>
            )}

            <button
              className="change-phone-cancel-btn"
              onClick={() => navigate("/settings")}
              disabled={loading}
            >
              Back to Settings
            </button>
          </div>
        </Card>
      </div>

      <Footer />
      <TrackUserHistory
        type={sessionStorage.getItem("type")}
        id={sessionStorage.getItem("id")}
        pathname={location.pathname}
        event="update_phone"
      />
    </>
  );
}

export default ChangePhoneNumber;
