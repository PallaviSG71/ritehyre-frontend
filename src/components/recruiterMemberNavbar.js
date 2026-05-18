
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import NavDropdown from "react-bootstrap/NavDropdown";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import "../App.css";
import TrackUserHistory from "./trackuserhistory";
import LogoutModal from './LogoutModal';

function RecruiterMemberNavbar() {
    const [logoutdetails, setLogoutDetails] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const location = useLocation();

    const navigate = useNavigate();

    const Logout = () => {
        setShowLogoutModal(true);
    };

    const handleConfirmLogout = () => {
        setLogoutDetails(true);
        setShowLogoutModal(false);
        setTimeout(() => {
            navigate("/");
        }, 100);
    };

    return (
        <Navbar expand="lg" className="main-navbar" >
            <Container fluid>
                <Navbar.Brand
                    className="main-navbar"
                    href="/recruiterhome"
                    style={{ fontSize: "35px", color: "white" }}
                >
                    Ritehyre  (Member)
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="navbarScroll" />
                <Navbar.Collapse id="navbarScroll">
                    <Nav
                        className="me-auto my-2 my-lg-0"
                        style={{ maxHeight: "100px" }}
                        navbarScroll
                    >
                        <Nav.Link onClick={() => navigate("/recruiterprofile")} style={{ color: "white", cursor: 'pointer' }}>
                            Recruiter Profile
                        </Nav.Link>
                        <NavDropdown title="Menu" id="navbarScrollingDropdown">
                            <NavDropdown.Item onClick={() => navigate("/addjobposting")}>Post a Job</NavDropdown.Item>
                            <NavDropdown.Divider />
                            <NavDropdown.Item onClick={() => navigate("/viewjobpostings")}>
                                Jobs posted
                            </NavDropdown.Item>
                            <NavDropdown.Divider />
                            <NavDropdown.Item onClick={() => navigate("/verifyaadhaar")}>
                                Candidate's Existing Offers
                            </NavDropdown.Item>
                            <NavDropdown.Divider />
                            <NavDropdown.Item onClick={() => navigate("/draganddropjdfiles")}>
                                Upload Multiple Files and Check Fit
                            </NavDropdown.Item>
                        </NavDropdown>
                        <Nav.Link onClick={() => navigate("/recruitermembersettings")} style={{ color: "white", cursor: 'pointer' }}>
                            Settings
                        </Nav.Link>
                        <Nav.Link onClick={() => navigate("/dragordrop")} style={{ color: "white", cursor: 'pointer' }}>
                            Upload JD
                        </Nav.Link>
                        <Nav.Link onClick={() => navigate("/tokens")} style={{ color: "white", cursor: 'pointer' }}>
                            Tokens
                        </Nav.Link>
                        <Nav.Link onClick={Logout} style={{ color: "white", cursor: 'pointer' }}>
                            Logout
                            {logoutdetails === true ? (
                                <TrackUserHistory
                                    type={sessionStorage.getItem("type")}
                                    id={sessionStorage.getItem("id")}
                                    pathname={location.pathname}
                                    event="logout"
                                />
                            ) : null}
                        </Nav.Link>
                    </Nav>
                </Navbar.Collapse>
            </Container>
            <LogoutModal
                show={showLogoutModal}
                onHide={() => setShowLogoutModal(false)}
                onConfirm={handleConfirmLogout}
            />
        </Navbar>
    );
}

export default RecruiterMemberNavbar;
