import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ToastNotification from "../components/ToastNotification";
import { Card, Button, Form } from "react-bootstrap";
import './AddWorkDetails.css'; // New CSS file

function AddWorkDetails() {
    const navigate = useNavigate();
    const [alertMessage, setAlertMessage] = useState('');
    const [variant, setVariant] = useState('');
    const [ifAddJobDetailsResponse, setifAddJobDetailsResponse] = useState(false);
    const [position, setPosition] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [city, setCity] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isCurrentJob, setIsCurrentJob] = useState(false);

    const AddJobDetails = async () => {
        // Mandatory field validation
        if (!position || !companyName || !city || !startDate || (!endDate && !isCurrentJob)) {
            setAlertMessage("Please fill all the mandatory fields.");
            setVariant('warning');
            setifAddJobDetailsResponse(true);
            window.scrollTo(0, 0);
            return;
        }

        try {
            const data = {
                position: position,
                companyName: companyName,
                city: city,
                startDate: startDate,
                endDate: endDate,
                isCurrentJob: isCurrentJob
            }
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/addworkdetails/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Token " + sessionStorage.getItem("authtoken"),
                    },
                    body: JSON.stringify({ id: sessionStorage.id, data: data }),
                },
            );
            const res = await response.json();
            if (response.ok) {
                setAlertMessage(res.successmsg || "Work details added successfully!");
                setVariant('success');
                setifAddJobDetailsResponse(true);
                // Redirect after a short delay so user can see the success toast
                setTimeout(() => {
                    navigate("/candidateprofile");
                }, 1500);
            } else {
                setAlertMessage(res.errmsg || res.alertmsg || "Failed to add work details");
                setVariant('danger');
                setifAddJobDetailsResponse(true);
            }

        } catch (error) {
            setAlertMessage(error.message || "An error occurred");
            setVariant('danger');
        }
    }

    return (
        <div className="add-work-details-page">
            <Candidatenavbar />
            <ToastNotification
                show={ifAddJobDetailsResponse}
                onClose={() => {
                    setifAddJobDetailsResponse(false);
                    setVariant("");
                    setAlertMessage("");
                }}
                message={alertMessage}
                variant={variant}
            />

            <div className="add-work-details-container">
                <h1 className="add-work-details-title">Current Position Details</h1>
                <p className="text-center text-muted mb-4">Provide your professional journey information</p>

                <Card className="add-work-details-card">
                    <Form className="add-work-details-form">
                        <Form.Check
                            type="checkbox"
                            label="I currently work here"
                            id="currentJobCheckbox"
                            checked={isCurrentJob}
                            onChange={(e) => {
                                setIsCurrentJob(e.target.checked);
                                if (e.target.checked) {
                                    setEndDate(new Date().toISOString().split('T')[0]);
                                }
                            }}
                        />

                        <Form.Group className="mb-3">
                            <Form.Label>Position*</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Senior Software Engineer"
                                onChange={(e) => setPosition(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Company Name*</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Tech Solutions Inc."
                                onChange={(e) => setCompanyName(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>City*</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. San Francisco"
                                onChange={(e) => setCity(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Start Date*</Form.Label>
                            <Form.Control
                                type="date"
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label>End Date*</Form.Label>
                            <Form.Control
                                type="date"
                                value={isCurrentJob ? new Date().toISOString().split('T')[0] : endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                disabled={isCurrentJob}
                            />
                        </Form.Group>

                        <div className="add-work-details-submit-container">
                            <Button
                                className="add-work-details-submit-button"
                                type="button"
                                onClick={AddJobDetails}
                            >
                                Submit
                            </Button>
                        </div>
                    </Form>
                </Card>
            </div>

            <Footer />
        </div>
    )
}

export default AddWorkDetails;
