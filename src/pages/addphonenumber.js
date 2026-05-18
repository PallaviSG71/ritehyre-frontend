/**
 * AddPhoneNumber Page
 * Allows users to add a new phone number to their account with OTP verification.
 * Sends OTP to the new phone number and verifies before updating.
 * Accessible by candidates, recruiters, and companies.
 */
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import CenterDivider from "../components/divider";
import { useState } from "react";
import { Button, Card, Form, Toast, ToastContainer } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function AddPhoneNumber() {
    const navigate = useNavigate();
    const [newPhoneNumber, setNewPhoneNumber] = useState("");
    const [alertmsg, setAlertMsg] = useState("");
    const [variant, setVariant] = useState("");
    const [showToast, setShowToast] = useState(false);
    const [ifOTPsent, setIfOTPsent] = useState(false);
    const [otp, setOtp] = useState("");
    const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);

    const addPhoneNumbersendOTP = async (newPhoneNumber) => {
        if (!newPhoneNumber) {
            setAlertMsg("Please enter a phone number.");
            setVariant("warning");
            setShowToast(true);
            return;
        }
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/addphonenumbersendotp/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Token " + sessionStorage.getItem("authtoken"),
                    },
                    body: JSON.stringify({
                        oldphonenumber: sessionStorage.phonenumber,
                        type: sessionStorage.type,
                        newphonenumber: newPhoneNumber,
                    }),
                },
            );

            if (response.ok) {
                const responseData = await response.json();

                if ("successmsg" in responseData) {
                    if (responseData.successmsg.length > 0) {
                        setAlertMsg(responseData.successmsg);
                        setVariant("success");
                        setShowToast(true);
                        setIfOTPsent(true);
                        setOtp(responseData.otp);
                        setOtpDigits(["", "", "", "", "", ""]);
                    }
                } else if ("alertmsg" in responseData) {
                    setAlertMsg(responseData.alertmsg);
                    setVariant("warning");
                    setShowToast(true);
                } else if ("errmsg" in responseData) {
                    setAlertMsg(responseData.errmsg);
                    setVariant("danger");
                    setShowToast(true);
                }
            } else {
                const errorData = await response.json();
                alert(
                    "Something happened on our end, how about we try this later?: " +
                    errorData.message || "Something went wrong.",
                );
            }
        } catch (error) {
            console.error(error);
        }
    }

    const handleVerifyOTP = () => {
        const enteredOTP = otpDigits.join("");
        if (enteredOTP === otp) {
            addPhoneNumberVerifyOTP(newPhoneNumber, otp);
        } else {
            setAlertMsg("OTP does not match");
            setVariant("danger");
            setShowToast(true);
        }
    };

    const handleOtpChange = (index, value) => {
        if (value.length > 1) {
            value = value.slice(-1);
        }
        if (value && !/^\d$/.test(value)) {
            return;
        }

        const newOtpDigits = [...otpDigits];
        newOtpDigits[index] = value;
        setOtpDigits(newOtpDigits);

        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-input-${index + 1}`);
            if (nextInput) {
                nextInput.focus();
            }
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
            const prevInput = document.getElementById(`otp-input-${index - 1}`);
            if (prevInput) {
                prevInput.focus();
            }
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, 6);
        if (/^\d+$/.test(pastedData)) {
            const newOtpDigits = [...otpDigits];
            for (let i = 0; i < pastedData.length && i < 6; i++) {
                newOtpDigits[i] = pastedData[i];
            }
            setOtpDigits(newOtpDigits);
            const focusIndex = Math.min(pastedData.length - 1, 5);
            const input = document.getElementById(`otp-input-${focusIndex}`);
            if (input) {
                input.focus();
            }
        }
    };

    const addPhoneNumberVerifyOTP = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/addphonenumberconfirmation/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Token " + sessionStorage.getItem("authtoken"),
                    },
                    body: JSON.stringify({
                        oldphonenumber: sessionStorage.phonenumber,
                        type: sessionStorage.type,
                        newphonenumber: newPhoneNumber,
                        otp: otp
                    }),
                },
            );

            if (response.ok) {
                const responseData = await response.json();

                if ("successmsg" in responseData) {
                    if (responseData.successmsg.length > 0) {
                        setAlertMsg(responseData.successmsg);
                        setVariant("success");
                        setShowToast(true);
                        setTimeout(() => {
                            if (sessionStorage.type === "company") {
                                navigate("/companyhome");
                            } else if (sessionStorage.type === "candidate") {
                                navigate("/homepage");
                            } else {
                                navigate("/recruiterhome");
                            }
                        }, 3000)
                    }
                } else if ("alertmsg" in responseData) {
                    setAlertMsg(responseData.alertmsg);
                    setVariant("warning");
                    setShowToast(true);
                } else if ("errmsg" in responseData) {
                    setAlertMsg(responseData.errmsg);
                    setVariant("danger");
                    setShowToast(true);
                }
            } else {
                const errorData = await response.json();
                alert(
                    "Something happened on our end, how about we try this later?: " +
                    errorData.message || "Something went wrong.",
                );
            }
        } catch (error) {
            console.error(error);
        }
    }
    return (
        <>
            {sessionStorage.type === "company" ? (
                sessionStorage.getItem('companyusertype') === 'member' ? (
                    <CompanyMemberNavbar />
                ) : (
                    <Companynavbar />
                )
            ) : sessionStorage.type === "candidate" ? (
                <Candidatenavbar />
            ) : sessionStorage.getItem('recruiterusertype') === 'member' ? (
                <RecruiterMemberNavbar />
            ) : (
                <Recruiternavbar />
            )}
            <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
                <Toast
                    show={showToast}
                    onClose={() => setShowToast(false)}
                    delay={5000}
                    autohide
                    bg={variant}
                >
                    <Toast.Header>
                        <strong className="me-auto">
                            {variant === "success" ? "Success" : variant === "warning" ? "Warning" : "Error"}
                        </strong>
                    </Toast.Header>
                    <Toast.Body className={variant === "success" || variant === "danger" ? "text-white" : ""}>
                        {alertmsg}
                    </Toast.Body>
                </Toast>
            </ToastContainer>
            <h1 className="view-company-members-heading">Add Phone Number</h1>
            <CenterDivider />
            {ifOTPsent === false ? (
                <div style={{ display: "flex", justifyContent: "center", marginTop: "30px" }}>
                    <Card style={{ padding: "20px 40px", textAlign: "center" }}>
                        <Card.Text style={{ marginBottom: "10px" }}>Add a Phone Number</Card.Text>
                        <Form.Control placeholder="Enter Phone Number" onChange={(e) => setNewPhoneNumber(e.target.value)} required />
                        <Button variant="outline-primary" onClick={() => addPhoneNumbersendOTP(newPhoneNumber)}>
                            Send OTP
                        </Button>
                    </Card>
                </div>
            ) : (
                <div style={{ display: "flex", justifyContent: "center", marginTop: "30px" }}>
                    <Card style={{ padding: "30px 50px", textAlign: "center" }}>
                        <Card.Text style={{ marginBottom: "20px", fontSize: "18px", fontWeight: "500" }}>Enter OTP</Card.Text>
                        <p style={{ color: "#666", marginBottom: "20px", fontSize: "14px" }}>
                            We've sent a verification code to your phone
                        </p>
                        <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginBottom: "25px" }}>
                            {otpDigits.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`otp-input-${index}`}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    onPaste={handleOtpPaste}
                                    style={{
                                        width: "50px",
                                        height: "55px",
                                        textAlign: "center",
                                        fontSize: "24px",
                                        fontWeight: "600",
                                        border: digit ? "2px solid #0d6efd" : "2px solid #dee2e6",
                                        borderRadius: "12px",
                                        outline: "none",
                                        transition: "all 0.2s ease",
                                        backgroundColor: digit ? "#f8f9ff" : "#fff",
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = "#0d6efd";
                                        e.target.style.boxShadow = "0 0 0 3px rgba(13, 110, 253, 0.15)";
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = digit ? "#0d6efd" : "#dee2e6";
                                        e.target.style.boxShadow = "none";
                                    }}
                                />
                            ))}
                        </div>
                        <Button
                            variant="primary"
                            onClick={() => handleVerifyOTP()}
                            style={{
                                padding: "12px 40px",
                                fontSize: "16px",
                                borderRadius: "10px",
                                fontWeight: "500"
                            }}
                        >
                            Verify OTP
                        </Button>
                    </Card>
                </div>
            )}
            <Footer />
        </>
    );
}

export default AddPhoneNumber;
