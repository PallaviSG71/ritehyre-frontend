import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToastNotification from "../components/ToastNotification";
import { Card, Button, Form } from "react-bootstrap";
import './AddEducationDetails.css'; // New professional CSS

function AddEducationDetails() {
    const navigate = useNavigate();
    const [alertMessage, setAlertMessage] = useState('');
    const [variant, setVariant] = useState('');
    const [ifAddEducationDetailsResponse, setifAddEducationDetailsResponse] = useState(false);
    const [degree, setDegree] = useState('');
    const [institution, setInstitution] = useState('');
    const [city, setCity] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentJob, setCurrentJob] = useState(false);
    const [duration, setDuration] = useState(parseInt(0));

    const handleAddEducationDetails = async () => {
        if (degree === '' || institution === '' || city === '' || startDate === '' || (endDate === '' && !currentJob)) {
            setAlertMessage("Please fill all the mandatory fields");
            setVariant('danger');
            setifAddEducationDetailsResponse(true);
            return;
        }

        const data = {
            degree: degree,
            institution: institution,
            city: city,
            startDate: startDate,
            endDate: endDate,
            currentJob: currentJob,
            duration: duration,
        }
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/addeducationdetails/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Token " + sessionStorage.getItem("authtoken"),
                    },
                    body: JSON.stringify({ id: sessionStorage.id, data: data }),
                },
            );
            var responseData = await response.json();
            setifAddEducationDetailsResponse(true);
            window.scrollTo(0, 0);

            if (response.ok && (responseData.successmsg)) {
                setAlertMessage(responseData.successmsg);
                setVariant('success');
                setTimeout(() => {
                    navigate("/candidateprofile");
                }, 1500);
            } else {
                setAlertMessage(responseData.alertmsg || responseData.errmsg || "An error occurred");
                setVariant(responseData.alertmsg ? 'warning' : 'danger');
            }

        } catch (error) {
            setAlertMessage(error.message || "An error occurred");
            setVariant('danger');
            setifAddEducationDetailsResponse(true);
        }
    }

    return (
        <div className="add-education-details-page">
            <Candidatenavbar />
            <ToastNotification
                show={ifAddEducationDetailsResponse}
                onClose={() => {
                    setifAddEducationDetailsResponse(false);
                    setVariant("");
                    setAlertMessage("");
                }}
                message={alertMessage}
                variant={variant}
            />

            <div className="add-education-details-container">
                <h1 className="add-education-details-title">Academic Details</h1>
                <p className="text-center text-muted mb-4">Add your educational qualifications to your professional profile</p>

                <Card className="add-education-details-card">
                    <Form className="add-education-details-form" onSubmit={(e) => e.preventDefault()}>
                        <Form.Group className="mb-3">
                            <Form.Label>Degree*</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Bachelor of Science"
                                onChange={(e) => setDegree(e.target.value)}
                                value={degree}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Institution*</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Stanford University"
                                onChange={(e) => setInstitution(e.target.value)}
                                value={institution}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>City*</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Palo Alto"
                                onChange={(e) => setCity(e.target.value)}
                                value={city}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Start Date*</Form.Label>
                            <Form.Control
                                type="date"
                                onChange={(e) => setStartDate(e.target.value)}
                                value={startDate}
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>End Date*</Form.Label>
                            <Form.Control
                                type="date"
                                onChange={(e) => setEndDate(e.target.value)}
                                value={endDate}
                                disabled={currentJob}
                            />
                        </Form.Group>

                        {currentJob && (
                            <Form.Group className="mb-3">
                                <Form.Label>Current duration (in years)*</Form.Label>
                                <Form.Control
                                    type="number"
                                    onChange={(e) => setDuration(e.target.value)}
                                    value={duration}
                                    placeholder="Number of years completed"
                                />
                            </Form.Group>
                        )}

                        <Form.Check
                            id="currentEduCheckbox"
                            label="I am currently pursuing this"
                            onChange={(e) => setCurrentJob(e.target.checked)}
                            checked={currentJob}
                            className="mb-4"
                        />

                        <div className="add-education-details-submit-container">
                            <Button
                                className="add-education-details-submit-button"
                                type="button"
                                onClick={handleAddEducationDetails}
                            >
                                Save Education
                            </Button>
                        </div>
                    </Form>
                </Card>
            </div>

            <Footer />
        </div>
    )
}

export default AddEducationDetails;
