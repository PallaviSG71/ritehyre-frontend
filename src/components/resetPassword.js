import Navbar from "./Navbar";
import Footer from "./footer";
import ToastNotification from "./ToastNotification";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Button from "react-bootstrap/esm/Button";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import OtpInput from "./OtpInput";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

function ResetPassword() {
    const navigate = useNavigate();

    const [identifier, setIdentifier] = useState("");
    const [otp, setOtp] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [resetToken, setResetToken] = useState("");

    const [step, setStep] = useState(1);

    const [alertMessage, setAlertMessage] = useState("");
    const [variant, setVariant] = useState("");
    const [ifResponse, setIfResponse] = useState(false);
    const [loading, setLoading] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const [otpTimer, setOtpTimer] = useState(0);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        let interval;
        if (otpTimer > 0) {
            interval = setInterval(() => {
                setOtpTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [otpTimer]);

    useEffect(() => {
        let interval;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const requestOTP = async (e) => {
        e.preventDefault();
        if (!identifier) {
            setAlertMessage("Please enter your email or phone number.");
            setVariant("warning");
            setIfResponse(true);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/forgotpasswordsendotp/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ identifier: identifier }),
                }
            );

            const responseData = await response.json();
            setIfResponse(true);

            if ("successmsg" in responseData) {
                setAlertMessage(responseData.successmsg);
                setVariant("primary");
                setStep(2);
                setOtpTimer(300);
                setResendTimer(60);
            } else if ("alertmsg" in responseData) {
                setAlertMessage(responseData.alertmsg);
                setVariant("warning");
            } else if ("errmsg" in responseData) {
                setAlertMessage(responseData.errmsg);
                setVariant("danger");
            }
        } catch (error) {
            console.error(error);
            setAlertMessage("Something went wrong. Please try again later.");
            setVariant("danger");
            setIfResponse(true);
        } finally {
            setLoading(false);
        }
    };

    const verifyOTP = async (e) => {
        e.preventDefault();
        if (!otp) {
            setAlertMessage("Please enter the OTP.");
            setVariant("warning");
            setIfResponse(true);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/forgotpasswordverifyotp/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ identifier: identifier, otp: otp }),
                }
            );

            const responseData = await response.json();
            setIfResponse(true);

            if ("successmsg" in responseData) {
                setAlertMessage(responseData.successmsg);
                setVariant("primary");
                setResetToken(responseData.reset_token);
                setStep(3);
            } else if ("alertmsg" in responseData) {
                setAlertMessage(responseData.alertmsg);
                setVariant("warning");
            } else if ("errmsg" in responseData) {
                setAlertMessage(responseData.errmsg);
                setVariant("danger");
            }
        } catch (error) {
            console.error(error);
            setAlertMessage("Something went wrong. Please try again later.");
            setVariant("danger");
            setIfResponse(true);
        } finally {
            setLoading(false);
        }
    };

    const resetPassword = async (e) => {
        e.preventDefault();
        if (!password || !confirmPassword) {
            setAlertMessage("Please enter and confirm your new password.");
            setVariant("warning");
            setIfResponse(true);
            return;
        }

        if (password !== confirmPassword) {
            setAlertMessage("Passwords do not match.");
            setVariant("warning");
            setIfResponse(true);
            return;
        }

        if (password.length < 8 || password.length > 20) {
            setAlertMessage("Password must be 8-20 characters long.");
            setVariant("warning");
            setIfResponse(true);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/resetpassword/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        identifier: identifier,
                        password: password,
                        reset_token: resetToken,
                    }),
                }
            );

            const responseData = await response.json();
            setIfResponse(true);

            if ("successmsg" in responseData) {
                setAlertMessage(responseData.successmsg);
                setVariant("primary");
                setTimeout(() => {
                    navigate("/");
                }, 2000);
            } else if ("alertmsg" in responseData) {
                setAlertMessage(responseData.alertmsg);
                setVariant("warning");
            } else if ("errmsg" in responseData) {
                setAlertMessage(responseData.errmsg);
                setVariant("danger");
            }
        } catch (error) {
            console.error(error);
            setAlertMessage("Something went wrong. Please try again later.");
            setVariant("danger");
            setIfResponse(true);
        } finally {
            setLoading(false);
        }
    };

    const resendOTP = async () => {
        if (resendTimer > 0) return;

        setLoading(true);
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/forgotpasswordsendotp/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ identifier: identifier }),
                }
            );

            const responseData = await response.json();
            setIfResponse(true);

            if ("successmsg" in responseData) {
                setAlertMessage("New OTP sent successfully!");
                setVariant("primary");
                setOtpTimer(300);
                setResendTimer(60);
                setOtp("");
            } else {
                setAlertMessage(responseData.errmsg || responseData.alertmsg || "Failed to resend OTP.");
                setVariant("danger");
            }
        } catch (error) {
            console.error(error);
            setAlertMessage("Failed to resend OTP. Please try again.");
            setVariant("danger");
            setIfResponse(true);
        } finally {
            setLoading(false);
        }
    };

    const renderStep1 = () => (
        <>
            <h4 style={{ textAlign: "center" }}>Reset Password</h4>
            <p style={{ textAlign: "center", color: "#666" }}>
                Enter your email or phone number to receive an OTP
            </p>
            <Form.Label>Email address or Phone Number</Form.Label>
            <Form.Control
                type="text"
                placeholder="Enter email or phone number"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
            />
            <br />
            <Button onClick={requestOTP} disabled={loading}>
                {loading ? "Sending..." : "Send OTP"}
            </Button>
        </>
    );


    const renderStep2 = () => (
        <>
            <h4 style={{ textAlign: "center" }}>Verify OTP</h4>
            <p style={{ textAlign: "center", color: "#666" }}>
                Enter the OTP sent to {identifier}
            </p>
            {otpTimer > 0 && (
                <p style={{ textAlign: "center", color: otpTimer < 60 ? "red" : "#666" }}>
                    OTP expires in: {formatTime(otpTimer)}
                </p>
            )}
            <OtpInput length={6} onChange={(otpValue) => setOtp(otpValue)} />
            <br />
            <Button onClick={verifyOTP} disabled={loading}>
                {loading ? "Verifying..." : "Verify OTP"}
            </Button>
            <br />
            <br />
            <Button
                variant="link"
                onClick={resendOTP}
                disabled={resendTimer > 0 || loading}
                style={{ padding: 0 }}
            >
                {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : "Resend OTP"}
            </Button>
            <br />
            <Button
                variant="link"
                onClick={() => setStep(1)}
                style={{ padding: 0 }}
            >
                ← Change email/phone
            </Button>
        </>
    );

    const renderStep3 = () => (
        <>
            <h4 style={{ textAlign: "center" }}>Set New Password</h4>
            <Form.Label>New Password</Form.Label>
            <InputGroup>
                <Form.Control
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <Button
                    variant="outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ borderColor: "#ced4da" }}
                >
                    {<FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />}
                </Button>
            </InputGroup>
            <Form.Text muted>
                Password must be 8-20 characters long, contain letters and numbers.
            </Form.Text>
            <br />
            <br />
            <Form.Label>Confirm Password</Form.Label>
            <InputGroup>
                <Form.Control
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                />
                <Button
                    variant="outline-secondary"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ borderColor: "#ced4da" }}
                >
                    {<FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />}
                </Button>
            </InputGroup>
            <br />
            <Button onClick={resetPassword} disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
            </Button>
        </>
    );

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
            <div className="loginform">
                <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
                    <span style={{ color: step >= 1 ? "#0d6efd" : "#ccc", fontWeight: step === 1 ? "bold" : "normal" }}>
                        1. Email/Phone
                    </span>
                    <span style={{ margin: "0 10px" }}>→</span>
                    <span style={{ color: step >= 2 ? "#0d6efd" : "#ccc", fontWeight: step === 2 ? "bold" : "normal" }}>
                        2. Verify OTP
                    </span>
                    <span style={{ margin: "0 10px" }}>→</span>
                    <span style={{ color: step >= 3 ? "#0d6efd" : "#ccc", fontWeight: step === 3 ? "bold" : "normal" }}>
                        3. New Password
                    </span>
                </div>

                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}

                <div className="login-pages-links-div">
                    <p style={{ textAlign: "center" }}>
                        Remember your password? <Link to="/login">Login</Link>
                    </p>
                </div>
            </div>
            <Footer />
        </>
    );
}

export default ResetPassword;
