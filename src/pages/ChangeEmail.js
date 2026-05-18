import Candidatenavbar from "../components/candidatenavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Footer from "../components/footer";
import { useState, useEffect } from "react";
import { Form, Button, Card, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import ToastNotification from "../components/ToastNotification";
import OtpInput from "../components/OtpInput";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faEnvelopeOpenText, faExclamationCircle } from '@fortawesome/free-solid-svg-icons';
import ConfirmationModal from "../components/ConfirmationModal";
import "./ChangeEmail.css";

function ChangeEmail() {
  const navigate = useNavigate();
  const [oldEmail, setOldEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [typeofEmail, setTypeOfEmail] = useState("");
  const [ifResponse, setIfResponse] = useState(false);
  const [typedVerificationCode, setTypedVerificationCode] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [alertMsg, setAlertMsg] = useState("");
  const [variant, setVariant] = useState("");
  const [ifChangeEmailConfirmation, setIfChangeEmailConfirmation] = useState(false);
  const [ifChangeEmailSendVerificationCodeResponse, setIfChangeEmailSendVerificationCodeResponse] = useState(false);
  const [ifChangeEmailConfirmResponse, setIfChangeEmailConfirmResponse] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    FetchUserProfile();
    AssignOldEmail();
  }, []);

  const FetchUserProfile = async () => {
    const userType = sessionStorage.getItem("type");
    const userId = sessionStorage.getItem("id");
    const token = sessionStorage.getItem("authtoken");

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
        if (userType === "company") {
          if (data.personal_email) sessionStorage.setItem("companyuseremail", data.personal_email);
          if (data.contact_email) sessionStorage.setItem("companyemail", data.contact_email);
          // Redetermine if they already selected an option
          const selectVal = document.querySelector(".change-email-input")?.value;
          if (selectVal) AssignOldEmail(selectVal);
        } else {
          const email = data.email || data.personal_email || data.contact_email || "";
          if (email) {
            sessionStorage.setItem("email", email);
            setOldEmail(email);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const AssignOldEmail = (emailType) => {
    const userType = sessionStorage.getItem("type");
    if (userType === "company") {
      if (emailType === "Personal Email") {
        setOldEmail(sessionStorage.getItem("companyuseremail") || sessionStorage.getItem("email") || "");
        setTypeOfEmail("personal_email");
      } else if (emailType === "Company Email") {
        setOldEmail(sessionStorage.getItem("companyemail") || "");
        setTypeOfEmail("company_email");
      } else {
        // Only reset if they explicitly select the default option
        if (emailType === "") {
          setOldEmail("");
          setTypeOfEmail("");
        }
      }
    } else {
      // Recruiter or Candidate
      setOldEmail(sessionStorage.getItem("email") || "");
      setTypeOfEmail(userType === "recruiter" ? "recruiter_email" : "candidate_email");
    }
  };

  const VerifyChangeEmail = async () => {
    if (!newEmail) {
      setAlertMsg("Please enter a new email address.");
      setVariant("danger");
      setIfChangeEmailSendVerificationCodeResponse(true);
      return;
    }
    if (newEmail === oldEmail) {
      setAlertMsg("Please enter a different email address.");
      setVariant("danger");
      setIfChangeEmailSendVerificationCodeResponse(true);
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    setShowConfirmModal(false);
    sendVerificationCode();
  };

  const sendVerificationCode = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/changeemailorpasswordorphno_sendverificationcode/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
            body: JSON.stringify({
              id: sessionStorage.getItem("id"),
              oldemail: oldEmail,
              newemail: newEmail,
              type: sessionStorage.type,
              typeofemail: typeofEmail,
              change_type: "email",
            }),
        },
      );

      if (response.ok) {
        const responseData = await response.json();
        setIfChangeEmailSendVerificationCodeResponse(true);
        if ("errmsg" in responseData) {
          setAlertMsg(responseData.errmsg);
          setVariant("danger");
        } else if ("successmsg" in responseData) {
          setIfResponse(true);
          setVerificationCode(responseData.otp);
          setIfChangeEmailConfirmation(true);
          setAlertMsg(responseData.successmsg);
          setVariant("success");
        }
      }
    } catch (error) {
      console.error("Upload error:", error);
      setAlertMsg("An error occurred. Please try again.");
      setVariant("danger");
      setIfChangeEmailSendVerificationCodeResponse(true);
    } finally {
      setLoading(false);
    }
  };

  const ConfirmChangeEmail = async () => {
    const inputNumber = Number(verificationCode);
    const typedNumber = Number(typedVerificationCode);

    if (inputNumber === typedNumber) {
      setLoading(true);
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/changeemailorpasswordorphno_confirmation/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Token " + sessionStorage.authtoken,
            },
            body: JSON.stringify({
              id: sessionStorage.getItem("id"),
              oldemail: oldEmail,
              newemail: newEmail,
              type: sessionStorage.type,
              typeofemail: typeofEmail,
              change_type: "email",
            }),
          },
        );

        if (response.ok) {
          const responseData = await response.json();
          setIfChangeEmailConfirmResponse(true);
          if ("errmsg" in responseData) {
            setAlertMsg(responseData.errmsg);
            setVariant("danger");
          } else if ("successmsg" in responseData) {
            setAlertMsg(responseData.successmsg + ' Redirecting to login page...');
            setVariant("success");
            setTimeout(() => {
              if (sessionStorage.type === "company") navigate("/companylogin");
              else if (sessionStorage.type === "recruiter") navigate("/recruiterlogin");
              else if (sessionStorage.type === "candidate") navigate("/login");
              sessionStorage.clear();
            }, 3000);
          }
        }
      } catch (error) {
        console.error("Upload error:", error);
        setAlertMsg("An error occurred. Please try again.");
        setVariant("danger");
        setIfChangeEmailConfirmResponse(true);
      } finally {
        setLoading(false);
      }
    } else {
      setIfChangeEmailConfirmResponse(true);
      setAlertMsg("Verification code does not match. Please try again.");
      setVariant("danger");
    }
  };

  return (
    <>
      {sessionStorage.type === "candidate" ? (
        <Candidatenavbar />
      ) : sessionStorage.type === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? <RecruiterMemberNavbar /> : <Recruiternavbar />
      ) : sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}

      <ToastNotification
        show={ifChangeEmailSendVerificationCodeResponse}
        onClose={() => setIfChangeEmailSendVerificationCodeResponse(false)}
        message={alertMsg}
        variant={variant}
      />
      <ToastNotification
        show={ifChangeEmailConfirmResponse}
        onClose={() => setIfChangeEmailConfirmResponse(false)}
        message={alertMsg}
        variant={variant}
      />

      <ConfirmationModal 
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirm}
        title="Change Email Address?"
        message={`Are you sure you want to change your email to ${newEmail}? A verification code will be sent to this address.`}
        confirmText="Send Code"
        cancelText="Cancel"
        variant="primary"
      />

      <div className="change-email-page">
        <Card className="change-email-card">
          <div className="text-center mb-4">
            <FontAwesomeIcon icon={ifChangeEmailConfirmation ? faEnvelopeOpenText : faEnvelope} size="3x" style={{ color: '#19183B', marginBottom: '15px' }} />
            <h2 className="change-email-title">{ifChangeEmailConfirmation ? "Confirm Email Change" : "Update Email Address"}</h2>
            <p className="change-email-subtitle">
              {ifChangeEmailConfirmation
                ? `Enter the 6-digit code sent to your new email ${newEmail}.`
                : "Enter your new email address to start the verification process."}
            </p>
          </div>

          <div className="change-email-form-content">
            {sessionStorage.type === "company" && !ifChangeEmailConfirmation && (
              <div className="change-email-input-group">
                <label className="change-email-label">Which E-Mail do you want to change?</label>
                <Form.Select
                  className="change-email-input"
                  onChange={(e) => AssignOldEmail(e.target.value)}
                >
                  <option value="">Select email type</option>
                  <option>Personal Email</option>
                  <option>Company Email</option>
                </Form.Select>
              </div>
            )}

            <div className="change-email-input-group">
              <label className="change-email-label">Current Email</label>
              <Form.Control
                className="change-email-input"
                value={oldEmail || (sessionStorage.getItem("type") === "company" && !typeofEmail ? "Select email type above" : "No current email found in session")}
                type="email"
                readOnly
              />
            </div>

            {!ifChangeEmailConfirmation ? (
              <>
                <div className="change-email-input-group">
                  <label className="change-email-label">New Email Address</label>
                  <Form.Control
                    className="change-email-input"
                    placeholder="Enter your new email address"
                    onChange={(e) => { setNewEmail(e.target.value); }}
                    required
                    type="email"
                  />
                </div>
                <button
                  className="change-email-submit-btn"
                  onClick={VerifyChangeEmail}
                  disabled={loading || !newEmail || (sessionStorage.type === "company" && !typeofEmail)}
                >
                  {loading ? <Spinner size="sm" /> : "Send Verification Code"}
                </button>
              </>
            ) : (
              <div className="otp-section">
                <h4 className="otp-title">Identity Verification</h4>
                <div style={{ margin: "20px 0" }}>
                  <OtpInput length={6} onChange={(otp) => setTypedVerificationCode(otp)} />
                </div>
                <button
                  className="change-email-submit-btn"
                  onClick={ConfirmChangeEmail}
                  disabled={loading}
                >
                  {loading ? <Spinner size="sm" /> : "Verify & Confirm Change"}
                </button>
                <button
                  className="change-email-cancel-btn"
                  onClick={() => { setIfChangeEmailConfirmation(false); setIfResponse(false); }}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            )}

            {!ifChangeEmailConfirmation && (
              <button
                className="change-email-cancel-btn"
                onClick={() => navigate("/settings")}
              >
                Back to Settings
              </button>
            )}
          </div>
        </Card>
      </div>
      <Footer />
    </>
  );
}

export default ChangeEmail;


