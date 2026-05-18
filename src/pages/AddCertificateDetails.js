import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToastNotification from "../components/ToastNotification";
import { Card, Button, Form } from "react-bootstrap";
import './AddCertificateDetails.css'; // New professional CSS

function AddCertificateDetails() {
    const navigate = useNavigate();
    const [alertMessage, setAlertMessage] = useState('');
    const [variant, setVariant] = useState('');
    const [ifAddCertificateDetailsResponse, setIfAddCertificateDetailsResponse] = useState(false);
    const [certificateName, setCertificateName] = useState('');
    const [institution, setInstitution] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentCertificate, setCurrentCertificate] = useState(false);
    const [licenseNumber, setLicenseNumber] = useState('');
    const [certificationLink, setCertificationLink] = useState('');

    const AddCertificateDetails = async () => {
        if (certificateName === '' || institution === '' || startDate === '' || (endDate === '' && !currentCertificate)) {
            setAlertMessage("Please fill all the mandatory fields");
            setVariant('danger');
            setIfAddCertificateDetailsResponse(true);
            return;
        }

        const data = {
            certificateName: certificateName,
            institution: institution,
            startDate: startDate,
            endDate: endDate,
            licenseNumber: licenseNumber,
            certificationLink: certificationLink,
        }
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/addcertificatedetails/",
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
                setAlertMessage(res.successmsg || "Certificate added successfully!");
                setVariant('success');
                setIfAddCertificateDetailsResponse(true);
                setTimeout(() => {
                    navigate("/candidateprofile");
                }, 1500);
            } else {
                setAlertMessage(res.errmsg || "Failed to add certificate");
                setVariant('danger');
                setIfAddCertificateDetailsResponse(true);
            }

        } catch (error) {
            setAlertMessage(error.message || "An error occurred");
            setVariant('danger');
        }
    }

    return (
        <div className="add-certificate-details-page">
            <Candidatenavbar />
            <ToastNotification
                show={ifAddCertificateDetailsResponse}
                onClose={() => {
                    setIfAddCertificateDetailsResponse(false);
                    setVariant("");
                    setAlertMessage("");
                }}
                message={alertMessage}
                variant={variant}
            />

            <div className="add-certificate-details-container">
                <h1 className="add-certificate-details-title">Certificate Details</h1>
                <p className="text-center text-muted mb-4">Showcase your professional achievements and credentials</p>

                <Card className="add-certificate-details-card">
                    <Form className="add-certificate-details-form" onSubmit={(e) => e.preventDefault()}>
                        <Form.Group className="mb-3">
                            <Form.Label>Certificate Name*</Form.Label>
                            <Form.Control
                                onChange={(e) => setCertificateName(e.target.value)}
                                value={certificateName}
                                placeholder="e.g. AWS Certified Developer"
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Institution*</Form.Label>
                            <Form.Control
                                onChange={(e) => setInstitution(e.target.value)}
                                value={institution}
                                placeholder="e.g. Amazon Web Services"
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Issued Date*</Form.Label>
                            <Form.Control
                                type="date"
                                onChange={(e) => setStartDate(e.target.value)}
                                value={startDate}
                                max={new Date().toISOString().split('T')[0]}
                                disabled={currentCertificate}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Expiry Date*</Form.Label>
                            <Form.Control
                                type="date"
                                onChange={(e) => setEndDate(e.target.value)}
                                value={endDate}
                                min={startDate || undefined}
                                disabled={currentCertificate}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>License Number</Form.Label>
                            <Form.Control
                                type="text"
                                onChange={(e) => setLicenseNumber(e.target.value)}
                                value={licenseNumber}
                                placeholder="Enter License Number (optional)"
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Certification Link</Form.Label>
                            <Form.Control
                                type="text"
                                onChange={(e) => setCertificationLink(e.target.value)}
                                value={certificationLink}
                                placeholder="https://verificationlink.com"
                            />
                        </Form.Group>

                        <Form.Check
                            id="currentCourseCheckbox"
                            label="I am currently pursuing this"
                            onChange={(e) => setCurrentCertificate(e.target.checked)}
                            checked={currentCertificate}
                            className="mb-4"
                        />

                        <div className="add-certificate-details-submit-container">
                            <Button
                                className="add-certificate-details-submit-button"
                                type="button"
                                onClick={AddCertificateDetails}
                            >
                                Submit Certificate
                            </Button>
                        </div>
                    </Form>
                </Card>
            </div>

            <Footer />
        </div>
    )
}

export default AddCertificateDetails;
