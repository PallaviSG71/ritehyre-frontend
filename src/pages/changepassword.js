import Candidatenavbar from "../components/candidatenavbar";
import Recruiternavbar from "../components/recruiternavbar";
import Companynavbar from "../components/companynavbar";
import PasswordInput from "../components/PasswordInput";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import ToastNotification from "../components/ToastNotification";
import Form from "react-bootstrap/Form";
import { useState } from "react";
import Footer from "../components/footer";
import Alert from "react-bootstrap/Alert";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import ConfirmationModal from "../components/ConfirmationModal";
import "bootstrap/dist/css/bootstrap.min.css";
import "../Settings.css";

function ChangePassword() {
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setnewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [ifChangePasswordResponse, setIfChangePasswordResponse] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpdateClick = (e) => {
    e.preventDefault();
    if (!isPasswordValid || !confirmPassword || !oldPassword) return;
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    setShowConfirmModal(false);
    updatePassword();
  };

  const updatePassword = async () => {
    const id = sessionStorage.getItem("id");
    const authtoken = sessionStorage.getItem("authtoken");
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/ritehyre/changepassword/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + authtoken,
          },
          body: JSON.stringify({
            oldpassword: oldPassword,
            newpassword: newPassword,
            confirmpassword: confirmPassword,
            id: id,
            type: sessionStorage.getItem("type") || sessionStorage.getItem("role"),
          }),
        }
      );

      const responseData = await response.json();

      if (response.ok) {
        setAlertMessage(responseData.successmsg || "Password has been changed successfully.");
        setVariant("success");
        setIfChangePasswordResponse(true);
        
        // Clear fields on success
        setOldPassword("");
        setnewPassword("");
        setConfirmPassword("");
        
        // Redirect back to settings after a delay
        setTimeout(() => navigate("/settings"), 2500);
      } else {
        setAlertMessage(responseData.errmsg || responseData.alertmsg || "Failed to change password.");
        setVariant("danger");
        setIfChangePasswordResponse(true);
      }
    } catch (error) {
      console.error(error);
      setAlertMessage("Connection error. Please try again.");
      setVariant("danger");
      setIfChangePasswordResponse(true);
    } finally {
      setLoading(false);
    }
  };

  const eyeToggleStyle = {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    cursor: 'pointer',
    color: '#6c757d',
    zIndex: 5,
    display: 'flex',
    alignItems: 'center',
  };

  return (
    <>
      {sessionStorage.type === "candidate" ? (
        <Candidatenavbar />
      ) : sessionStorage.type === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? (
          <RecruiterMemberNavbar />
        ) : (
          <Recruiternavbar />
        )
      ) : sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}
      
      <ToastNotification
        show={ifChangePasswordResponse}
        onClose={() => setIfChangePasswordResponse(false)}
        message={alertMessage}
        variant={variant}
      />

      <ConfirmationModal 
        show={showConfirmModal}
        onHide={() => setShowConfirmModal(false)}
        onConfirm={handleConfirm}
        title="Update Password?"
        message="Are you sure you want to change your password? You may need to log in again with your new credentials."
        confirmText="Update Now"
        cancelText="Cancel"
        variant="primary"
      />

      <div className="settings-page-container">
        <div className="settings-card-professional">
          <h2 className="settings-title-premium">Change Password</h2>
          
          <Form onSubmit={handleUpdateClick}>
            <Form.Group className="mb-3">
              <Form.Label className="settings-label-custom">Old Password</Form.Label>
              <div style={{ position: 'relative' }}>
                <Form.Control
                  type={showOldPassword ? "text" : "password"}
                  value={oldPassword}
                  placeholder="Enter old password"
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                  className="settings-input-custom"
                  style={{ paddingRight: '42px' }}
                />
                <span onClick={() => setShowOldPassword(!showOldPassword)} style={eyeToggleStyle}>
                  {showOldPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </span>
              </div>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="settings-label-custom">New Password</Form.Label>
              <PasswordInput
                value={newPassword}
                onChange={setnewPassword}
                setValid={setIsPasswordValid}
                className="settings-input-custom"
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label className="settings-label-custom">Confirm New Password</Form.Label>
              <div style={{ position: 'relative' }}>
                <Form.Control
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  placeholder="Confirm new password"
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="settings-input-custom"
                  autoComplete="new-password"
                  style={{ paddingRight: '42px' }}
                />
                <span onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={eyeToggleStyle}>
                  {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </span>
              </div>
            </Form.Group>

            <button
              type="submit"
              className="settings-btn-premium"
              disabled={!isPasswordValid || !confirmPassword || !oldPassword || loading}
            >
              {loading ? "Updating..." : "Update Password"}
            </button>

            <button
              type="button"
              className="settings-back-link"
              style={{ border: 'none', background: 'none', width: '100%' }}
              onClick={() => navigate("/forgotcredentials")}
            >
              Forgot Password?
            </button>
          </Form>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default ChangePassword;
