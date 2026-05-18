import React, { useState } from "react";
import Companynavbar from '../components/companynavbar';
import Recruiternavbar from '../components/recruiternavbar';
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import ToastNotification from "../components/ToastNotification";
import Footer from "../components/footer";
import TrackUserHistory from '../components/trackuserhistory';
import { useLocation } from 'react-router-dom';
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import '../Candidate.css';
import './AddMember.css';
import PasswordInput from "../components/PasswordInput";

function AddaMember() {
    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [gender, setGender] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [role, setRole] = useState('');
    const [password, setPassword] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [variant, setVariant] = useState('');
    const location = useLocation();
    const [ifAddAMemberResponse, setIfAddAMemberResponse] = useState(false);
    const [isPasswordValid, setIsPasswordValid] = useState(false);

    const token = sessionStorage.getItem('authtoken');
    const adminId = sessionStorage.getItem('id');
    const accountType = sessionStorage.getItem('type') || sessionStorage.getItem('role');

    const fetchMembers = async () => {
        if (!token || !adminId) return;
        setLoadingMembers(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/ritehyre/getmembersofcompany/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Token ' + token },
                body: JSON.stringify({ id: adminId, type: accountType })
            });
            const data = await response.json();
            if (response.ok && data.all_members) {
                setMembers(data.all_members);
            }
        } catch (error) {
            console.error("Error fetching members:", error);
        }
        setLoadingMembers(false);
    };

    React.useEffect(() => {
        fetchMembers();
    }, []);

    const data = { name, email, gender, phonenumber: phoneNumber, role, password, type: sessionStorage.getItem('type') || sessionStorage.getItem('role') };
    const adminDetails = { name: sessionStorage.getItem('recruitername'), id: sessionStorage.getItem('id') };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !email || !gender || !phoneNumber || !role || !password) {
            setAlertMessage("Please fill all the fields.");
            setVariant('warning');
            window.scrollTo(0, 0);
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/ritehyre/addamember/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Token ' + token },
                body: JSON.stringify({ data, adminDetails })
            });

            const responseData = await response.json();
            window.scrollTo(0, 0);

            if (response.ok) {
                if (responseData.successmsg) { 
                    setAlertMessage(responseData.successmsg); 
                    setVariant('success'); 
                    setIfAddAMemberResponse(true);
                    fetchMembers();
                }
                else if (responseData.alertmsg) { setAlertMessage(responseData.alertmsg); setVariant('warning'); setIfAddAMemberResponse(true); }
                else if (responseData.errmsg) { setAlertMessage(responseData.errmsg); setVariant('danger'); setIfAddAMemberResponse(true); }
            } else {
                setAlertMessage(responseData.message || "Something went wrong.");
                setVariant('danger');
                setIfAddAMemberResponse(true);
            }
        } catch (error) {
            setAlertMessage("Server error. Please try again later.");
            setVariant('danger');
            setIfAddAMemberResponse(true);
            window.scrollTo(0, 0);
        }
    };

    const handlePhoneChange = (e) => {
        const value = e.target.value;
        if (/^\d*$/.test(value)) { setPhoneNumber(value); setAlertMessage(''); }
        else { setAlertMessage('Only digits are allowed.'); setVariant('warning'); }
    };

    return (
        <>
            {sessionStorage.getItem('type') === "company" ? (
                sessionStorage.getItem('companyusertype') === 'member' ? (
                    <CompanyMemberNavbar />
                ) : (
                    <Companynavbar />
                )
            ) : sessionStorage.getItem('recruiterusertype') === 'member' ? (
                <RecruiterMemberNavbar />
            ) : (
                <Recruiternavbar />
            )}

            <ToastNotification
                show={ifAddAMemberResponse}
                onClose={() => {
                    setIfAddAMemberResponse(false);
                    setAlertMessage("");
                    setVariant("");
                }}
                message={alertMessage}
                variant={variant}
            />

            <div className="add-member-page animate-fade-in" style={{ paddingBottom: '80px' }}>
                <div className="add-member-container px-3">
                    <div className="add-member-glass-card shadow-lg mb-5">
                        <div className="add-member-header">
                            <h2>Add Team Member</h2>
                            <p>Collaborate by adding a new member to your workspace.</p>
                        </div>

                        {alertMessage && (
                            <Alert variant={variant} className="alert-premium shadow-sm">
                                {alertMessage}
                            </Alert>
                        )}

                        <Form onSubmit={handleSubmit} className="premium-form">
                            <Form.Group className="form-group-custom">
                                <label>Member Name</label>
                                <Form.Control
                                    type="text"
                                    placeholder="Enter full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="form-group-custom">
                                <label>Email Address</label>
                                <Form.Control
                                    type="email"
                                    placeholder="Enter email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </Form.Group>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="form-group-custom">
                                        <label>Gender</label>
                                        <Form.Select value={gender} onChange={(e) => setGender(e.target.value)} required>
                                            <option value="">Select</option>
                                            <option>Male</option>
                                            <option>Female</option>
                                            <option>Other</option>
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="form-group-custom">
                                        <label>Job Designation</label>
                                        <Form.Control
                                            type="text"
                                            placeholder="e.g. HR Manager"
                                            value={role}
                                            onChange={(e) => setRole(e.target.value)}
                                            required
                                        />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Form.Group className="form-group-custom">
                                <label>Phone Number</label>
                                <Form.Control
                                    type="tel"
                                    maxLength={10}
                                    placeholder="10-digit number"
                                    value={phoneNumber}
                                    onChange={handlePhoneChange}
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="form-group-custom">
                                <label>Password</label>
                                <PasswordInput
                                    value={password}
                                    onChange={setPassword}
                                    setValid={setIsPasswordValid}
                                />
                            </Form.Group>

                            <Button type="submit" className="submit-btn-premium mt-4">
                                Add Member
                            </Button>
                        </Form>
                    </div>

                    {/* Existing Members Section with Professional Table-like Layout */}
                    {accountType !== 'member' && (
                        <div className="existing-members-section mt-5 px-3">
                            <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
                                <h4 className="fw-bold m-0" style={{ color: '#19183B' }}>
                                    <span className="me-2">👥</span> Team Members Added by You
                                </h4>
                                <span className="badge rounded-pill bg-light text-dark border">
                                    Total: {members.length}
                                </span>
                            </div>

                            {loadingMembers ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                    <p className="text-muted mt-2">Fetching your team...</p>
                                </div>
                            ) : members.length > 0 ? (
                                <div className="member-list-premium shadow-sm border" style={{ borderRadius: '16px', overflow: 'hidden', background: '#fff' }}>
                                    <div className="list-group list-group-flush">
                                        {members.map((member) => (
                                            <div key={member._id} className="list-group-item list-group-item-action border-0 py-3 px-4 d-flex align-items-center justify-content-between flex-wrap gap-3 member-item-hover" style={{ borderBottom: '1px solid #f1f5f9 !important', transition: 'background-color 0.2s' }}>
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="member-avatar d-flex align-items-center justify-content-center text-white fw-bold shadow-sm" style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #19183B 0%, #3a3875 100%)', flexShrink: 0 }}>
                                                        {member.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <h6 className="mb-0 fw-bold" style={{ color: '#0f172a' }}>{member.name}</h6>
                                                        <p className="mb-0 text-primary small fw-semibold">{member.job_designation}</p>
                                                    </div>
                                                </div>

                                                <div className="d-flex align-items-center gap-4 flex-grow-1 justify-content-end text-end">
                                                    <div className="member-contact d-none d-md-block">
                                                        <div className="small text-muted mb-0">✉️ {member.email}</div>
                                                        <div className="small text-muted mb-0">📞 {member.phone_no || 'N/A'}</div>
                                                    </div>
                                                    
                                                    <div className="status-indicator">
                                                        <span className={`badge rounded-pill px-3 py-2 ${member.status?.toLowerCase() === 'active' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`} style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                             {member.status?.toUpperCase() || 'INVITED'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-5 bg-light rounded-4 border-dashed border-2">
                                    <div className="mb-3" style={{ fontSize: '2.5rem' }}>📭</div>
                                    <h6 className="text-muted fw-bold">No members found</h6>
                                    <p className="text-muted small mb-0">Members you invite will appear here in a professional list.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Footer />
            <TrackUserHistory
                type={sessionStorage.getItem('type') || sessionStorage.getItem('role')}
                id={sessionStorage.getItem('id')}
                pathname={location.pathname}
                event='login'
            />
        </>
    );
}

export default AddaMember;
