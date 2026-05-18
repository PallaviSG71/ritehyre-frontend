import React from "react";
import Companynavbar from "../components/companynavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Footer from "../components/footer";
import { useNavigate } from "react-router-dom";
import LogoutModal from "../components/LogoutModal";
import "../Settings.css";

function CompanySettings() {
    const navigate = useNavigate();

    const [showLogoutModal, setShowLogoutModal] = React.useState(false);

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    const handleConfirmLogout = () => {
        sessionStorage.clear();
        setShowLogoutModal(false);
        navigate("/");
    };

    const settingsLinks = [
        { label: "Company Profile", path: "/companyprofile" },
        { label: "Change Password", path: "/changepassword" },
        { label: "Update Phone Number", path: "/changephonenumber" },
        { label: "Update Email Address", path: "/ChangeEmail" },
    ];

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

            <div className="settings-page-container">
                <div className="settings-card-professional">
                    <h2 className="settings-title-premium">Company Member Settings</h2>

                    <p className="text-muted text-center mb-4">
                        Manage your corporate identity and security credentials
                    </p>

                    <div className="settings-hub-grid">
                        {settingsLinks.map((link, index) => (
                            <button
                                key={index}
                                className="settings-hub-btn"
                                onClick={() => navigate(link.path)}
                            >
                                <span>
                                    <span className="settings-icon">{link.icon}</span>
                                    {link.label}
                                </span>
                                <span className="arrow">→</span>
                            </button>
                        ))}

                        <button
                            className="settings-hub-btn logout"
                            onClick={handleLogout}
                        >
                            <span>
                                <span className="settings-icon"></span>
                                Logout
                            </span>
                            <span className="arrow">→</span>
                        </button>
                    </div>
                </div>
            </div>

            <LogoutModal
                show={showLogoutModal}
                onHide={() => setShowLogoutModal(false)}
                onConfirm={handleConfirmLogout}
            />

            <Footer />
        </>
    );
}

export default CompanySettings;
