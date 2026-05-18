import Candidatenavbar from "./candidatenavbar";
import Recruiternavbar from "./recruiternavbar";
import Companynavbar from "./companynavbar";
import Footer from "./footer";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Button, Form, Card, InputGroup } from "react-bootstrap";
import ToastNotification from "./ToastNotification";
import OtpInput from "./OtpInput";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash, faEnvelope, faPhone, faShieldAlt } from '@fortawesome/free-solid-svg-icons';
import "./ForgotCredentials.css";

function ForgotCredentials() {
    const [AlertMsg, setAlertMsg] = useState("");
    const [ifAlertMsg, setIfAlertMsg] = useState(false);
    const [variant, setVariant] = useState("");
    const [selectedOption, setSelectedOption] = useState("");
    const [ifOptionSelected, setIfOptionSelected] = useState(false);
    const [sendOTPConfirmation, setSendOTPConfirmation] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState("");
    const [typedOtp, setTypedOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const navigate = useNavigate();

    const handleOptionClick = (option) => {
        setSelectedOption(option);
    };

    const sendOTPForCredentialChange = async () => {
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
                        type: sessionStorage.type,
                        change_type: 'password',
                        client_email: sessionStorage.type === 'company' ? sessionStorage.companyuseremail : sessionStorage.email,
                        client_phonenumber: sessionStorage.type === 'company' ? sessionStorage.companyphonenumber : sessionStorage.phonenumber,
                        otp_sent_to: selectedOption,
                    }),
                },
            );

            if (response.ok) {
                const responseData = await response.json();

                if ("errmsg" in responseData) {
                    setIfAlertMsg(true);
                    setAlertMsg(responseData.errmsg);
                    setVariant("danger");
                } else if ("successmsg" in responseData) {
                    setIfAlertMsg(true);
                    setSendOTPConfirmation(true);
                    setAlertMsg(responseData.successmsg);
                    setVariant("success");
                    setOtp(responseData.otp);
                }
            }
        } catch (error) {
            console.error("Upload error:", error);
        }
    }

    const changePasswordConfirmation = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/changeemailorpasswordorphno_confirmation/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Token " + sessionStorage.getItem("authtoken"),
                    },
                    body: JSON.stringify({
                        type: sessionStorage.type,
                        change_type: 'password',
                        client_email: sessionStorage.type === 'company' ? sessionStorage.companyuseremail : sessionStorage.email,
                        client_phonenumber: sessionStorage.type === 'company' ? sessionStorage.companyphonenumber : sessionStorage.phonenumber,
                        password: newPassword,
                    }),
                },
            );

            if (response.ok) {
                const responseData = await response.json();
                if ("errmsg" in responseData) {
                    setIfAlertMsg(true);
                    setAlertMsg(responseData.errmsg);
                    setVariant("danger");
                } else if ("successmsg" in responseData) {
                    setIfAlertMsg(true);
                    setSendOTPConfirmation(true);
                    setAlertMsg(responseData.successmsg);
                    setVariant("success");
                    setTimeout(() => navigate("/login"), 1500);
                }
            }
        } catch (error) {
            console.error("Upload error:", error);
        }
    }

    return (
        <>
            {sessionStorage.type === 'candidate' ? <Candidatenavbar /> : sessionStorage.type === 'recruiter' ? <Recruiternavbar /> : <Companynavbar />}
            <ToastNotification
                show={ifAlertMsg}
                onClose={() => { setVariant(""); setAlertMsg(""); setIfAlertMsg(false); }}
                message={AlertMsg}
                variant={variant}
            />

            <div className="forgot-credentials-page">
                <Card className="forgot-credentials-card">
                    <div className="text-center mb-4">
                        <FontAwesomeIcon icon={faShieldAlt} size="3x" style={{ color: '#19183B', marginBottom: '15px' }} />
                        <h2 className="forgot-credentials-title">Account Recovery</h2>
                    </div>

                    {ifOptionSelected === true && sendOTPConfirmation === true ? (<>
                        {otpSent === false ? (<>
                            <p className="forgot-credentials-subtitle">
                                Enter the verification code sent to your <strong>{selectedOption}</strong>: <br />
                                <span className="text-muted small">
                                    {selectedOption === "email" && sessionStorage.type === 'company' ? sessionStorage.companyuseremail : selectedOption === "phone" && sessionStorage.type === 'company' ? sessionStorage.companyphonenumber : selectedOption === "email" && sessionStorage.type !== "company" ? sessionStorage.email : sessionStorage.phonenumber}
                                </span>
                            </p>
                            <Form>
                                <Form.Group>
                                    <div style={{ margin: "20px 0" }}>
                                        <OtpInput length={6} onChange={(otp) => { setTypedOtp(otp); }} />
                                    </div>
                                </Form.Group>
                            </Form>
                            <button
                                className="forgot-credentials-submit-btn"
                                onClick={() => { if (typedOtp === otp) { setOtpSent(true); } else { setAlertMsg("Verification code does not match"); setVariant("danger"); setIfAlertMsg(true); } }}
                            >
                                Verify Code
                            </button>
                            <button
                                className="forgot-credentials-cancel-btn"
                                onClick={() => { setIfOptionSelected(false); setSendOTPConfirmation(false); }}
                            >
                                Cancel
                            </button>
                        </>) : null}
                        {otpSent === true ? (<>
                            <div className="text-start">
                                <Form.Group className="mb-3">
                                    <Form.Label className="small fw-bold">New Password</Form.Label>
                                    <InputGroup>
                                        <Form.Control
                                            className="forgot-credentials-input"
                                            type={showNewPassword ? "text" : "password"}
                                            placeholder="Enter new password"
                                            onChange={(e) => { setNewPassword(e.target.value); }}
                                            required
                                        />
                                        <Button
                                            variant="outline-secondary"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            style={{ border: "2px solid #e2e8f0", borderLeft: "none", borderRadius: "0 14px 14px 0" }}
                                        >
                                            <FontAwesomeIcon icon={showNewPassword ? faEyeSlash : faEye} />
                                        </Button>
                                    </InputGroup>
                                </Form.Group>
                                <Form.Group className="mb-4">
                                    <Form.Label className="small fw-bold">Confirm Password</Form.Label>
                                    <InputGroup>
                                        <Form.Control
                                            className="forgot-credentials-input"
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="Confirm password"
                                            onChange={(e) => { setConfirmNewPassword(e.target.value); }}
                                            required
                                        />
                                        <Button
                                            variant="outline-secondary"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            style={{ border: "2px solid #e2e8f0", borderLeft: "none", borderRadius: "0 14px 14px 0" }}
                                        >
                                            <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                                        </Button>
                                    </InputGroup>
                                </Form.Group>
                            </div>
                            <button
                                className="forgot-credentials-submit-btn"
                                onClick={() => { 
                                    if (!newPassword || !confirmNewPassword) {
                                        setAlertMsg("Please fill in both password fields."); 
                                        setVariant("danger"); 
                                        setIfAlertMsg(true);
                                    } else if (newPassword.length < 8) {
                                        setAlertMsg("Password must be at least 8 characters long."); 
                                        setVariant("danger"); 
                                        setIfAlertMsg(true);
                                    } else if (newPassword !== confirmNewPassword) {
                                        setAlertMsg("Passwords do not match."); 
                                        setVariant("danger"); 
                                        setIfAlertMsg(true);
                                    } else {
                                        changePasswordConfirmation();
                                    }
                                }}
                            >
                                Reset Password
                            </button>
                            <button
                                className="forgot-credentials-cancel-btn"
                                onClick={() => { setOtpSent(false); setIfOptionSelected(false); }}
                            >
                                Cancel
                            </button>
                        </>) : null}
                    </>) : ifOptionSelected === true && sendOTPConfirmation === false ? (<>
                        <p className="forgot-credentials-subtitle">
                            Confirm recovery via {selectedOption}: <br />
                            <strong>{selectedOption === "email" && sessionStorage.type === 'company' ? sessionStorage.companyuseremail : selectedOption === "phone" && sessionStorage.type === 'company' ? sessionStorage.companyphonenumber : selectedOption === "email" && sessionStorage.type !== "company" ? sessionStorage.email : sessionStorage.phonenumber}</strong>
                        </p>
                        <button className="forgot-credentials-submit-btn" onClick={sendOTPForCredentialChange}>
                            Send Verification Code
                        </button>
                        <button className="forgot-credentials-cancel-btn" onClick={() => setIfOptionSelected(false)}>
                            Go Back
                        </button>
                    </>) : (<>
                        <p className="forgot-credentials-subtitle">Select a method to receive your passsword reset verification code.</p>
                        <button className="forgot-credentials-option-btn" onClick={() => { handleOptionClick("email"); setIfOptionSelected(true) }}>
                            <FontAwesomeIcon icon={faEnvelope} /> Email Address
                        </button>
                        <button className="forgot-credentials-option-btn" onClick={() => { handleOptionClick("phone"); setIfOptionSelected(true) }}>
                            <FontAwesomeIcon icon={faPhone} /> Phone Number
                        </button>
                        {/* <hr className="my-4" /> */}
                        <span className="forgot-credentials-cancel-btn" onClick={() => navigate("/login")}>
                            Back to Login
                        </span>
                    </>)}

                </Card>
            </div>
            <Footer />
        </>
    );
}

export default ForgotCredentials;
