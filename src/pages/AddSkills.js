import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ToastNotification from "../components/ToastNotification";
import { Card, Button, Form } from "react-bootstrap";
import './AddSkills.css'; // New professional CSS

function AddSkills() {
    const navigate = useNavigate();
    const [existingSkills, setExistingSkills] = useState([]);
    const [newSkills, setNewSkills] = useState([]);
    const [newSkillInput, setNewSkillInput] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [variant, setVariant] = useState("");
    const [showToast, setShowToast] = useState(false);

    useEffect(() => {
        const retrieveSkills = async () => {
            try {
                const response = await fetch(
                    "http://127.0.0.1:8000/ritehyre/retrieveskills/",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({ id: sessionStorage.id }),
                    }
                );
                var responseData = await response.json();
                if (responseData.skills) {
                    setExistingSkills(responseData.skills);
                }
            } catch (error) {
                console.log(error);
            }
        };
        retrieveSkills();
    }, []);

    const handleAddSkill = () => {
        const trimmed = newSkillInput.trim();
        if (trimmed === "") return;

        const allSkills = [...existingSkills, ...newSkills];
        if (allSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
            setAlertMessage("This skill already exists.");
            setVariant("warning");
            setShowToast(true);
            return;
        }

        setNewSkills([...newSkills, trimmed]);
        setNewSkillInput("");
    };

    const handleRemoveNewSkill = (index) => {
        setNewSkills(newSkills.filter((_, i) => i !== index));
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddSkill();
        }
    };

    const handleSave = async () => {
        if (newSkills.length === 0) {
            setAlertMessage("No new skills to save.");
            setVariant("info");
            setShowToast(true);
            return;
        }

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/ritehyre/useraddedskills/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization:
                            "Token " + sessionStorage.getItem("authtoken"),
                    },
                    body: JSON.stringify({
                        id: sessionStorage.id,
                        skills: newSkills,
                    }),
                }
            );
            var responseData = await response.json();
            if (responseData.successmsg) {
                setAlertMessage(responseData.successmsg);
                setVariant("success");
                setShowToast(true);
                setExistingSkills([...existingSkills, ...newSkills]);
                setNewSkills([]);
                setTimeout(() => {
                    navigate("/candidateprofile");
                }, 1500);
            } else {
                setAlertMessage(responseData.errmsg || "Something went wrong.");
                setVariant("danger");
                setShowToast(true);
            }
        } catch (error) {
            setAlertMessage(error.message || "An error occurred");
            setVariant("danger");
            setShowToast(true);
        }
    };

    return (
        <div className="add-skills-page">
            <Candidatenavbar />
            <ToastNotification
                show={showToast}
                onClose={() => {
                    setShowToast(false);
                    setVariant("");
                    setAlertMessage("");
                }}
                message={alertMessage}
                variant={variant}
            />

            <div className="add-skills-container">
                <h1 className="add-skills-title-header">Skills Management</h1>
                <p className="text-center text-muted mb-4">Add or update your professional skill set to stand out to employers.</p>

                <Card className="add-skills-card">
                    <Card.Body>
                        <h4 className="add-skills-card-title">Professional Skills</h4>
                        <p className="add-skills-card-subtitle">
                            These skills represent your core competencies. They will appear on your profile and help employers find you.
                        </p>

                        <div className="skills-pills-container">
                            {existingSkills.length === 0 && newSkills.length === 0 && (
                                <p className="text-muted text-center w-100 my-2">No skills added yet.</p>
                            )}

                            {existingSkills.map((skill, index) => (
                                <span key={"existing-" + index} className="skill-pill">
                                    {skill}
                                </span>
                            ))}

                            {newSkills.map((skill, index) => (
                                <span key={"new-" + index} className="skill-pill skill-pill-new">
                                    {skill}
                                    <span
                                        className="skill-pill-remove"
                                        onClick={() => handleRemoveNewSkill(index)}
                                    >
                                        ✕
                                    </span>
                                </span>
                            ))}
                        </div>

                        <div className="add-skill-textarea-section">
                            <Form.Label className="add-skill-textarea-label">Add New Skill</Form.Label>
                            <div className="add-skill-textarea-row">
                                <Form.Control
                                    as="textarea"
                                    rows={1}
                                    placeholder="e.g. React.js, Python, Project Management"
                                    value={newSkillInput}
                                    onChange={(e) => setNewSkillInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    className="add-skill-textarea"
                                />
                                <Button
                                    onClick={handleAddSkill}
                                    className="add-skill-confirm-btn"
                                >
                                    Add
                                </Button>
                            </div>
                        </div>
                    </Card.Body>
                </Card>

                <div className="add-skills-submit-container">
                    <Button
                        className="add-skills-save-btn"
                        onClick={handleSave}
                    >
                        Save Updated Skills
                    </Button>
                </div>
            </div>

            <Footer />
        </div>
    );
}

export default AddSkills;
