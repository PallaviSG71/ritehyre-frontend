import Companynavbar from "../components/companynavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useEffect, useState } from "react";
import { Alert, Button, Card } from "react-bootstrap";
import ToastNotification from "../components/ToastNotification";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert as MuiAlert,
} from "@mui/material";
import { FaUser, FaBriefcase, FaPhone, FaVenusMars, FaTrashAlt, FaUserEdit } from "react-icons/fa";
import "../Company.css";
import "../App.css";

import "./ViewCompanyMembers.css";

function ViewMembers() {
  const [members, setMembers] = useState([]);
  const [hasMembers, setHasMembers] = useState(false);
  const [alertMsg, setAlertMsg] = useState("");
  const [variant, setVariant] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [loading, setLoading] = useState(false);

  const authToken = sessionStorage.getItem("authtoken");
  const userType = sessionStorage.getItem("type") || sessionStorage.getItem("role");
  const userId = sessionStorage.getItem("id");

  useEffect(() => {
    const getAllMembers = async () => {
      if (!authToken || !userType || !userId) {
        setAlertMsg("You are not logged in. Please login first.");
        setVariant("danger");
        setShowAlert(true);
        return;
      }

      try {
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/getmembersofcompany/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Token " + authToken,
            },
            body: JSON.stringify({ id: userId, type: userType }),
          }
        );

        const data = await response.json();

        if (response.ok && data.successmsg) {
          setMembers(data.all_members || []);
          setHasMembers(data.all_members && data.all_members.length > 0);
        } else if (data.alertmsg || data.errmsg) {
          setAlertMsg(data.alertmsg || data.errmsg);
          setVariant(data.alertmsg ? "warning" : "danger");
          setShowAlert(true);
        }
      } catch (error) {
        console.error("Fetch members error:", error);
        setAlertMsg("Failed to fetch members. Please try again.");
        setVariant("danger");
        setShowAlert(true);
      }
    };

    getAllMembers();
  }, [authToken, userId, userType]);

  const handleRemoveClick = (memberId) => {
    setSelectedMemberId(memberId);
    setOpenConfirm(true);
  };

  const confirmRemoveMember = async () => {
    if (!selectedMemberId || !authToken) return;
    setOpenConfirm(false);
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/removemember/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + authToken,
          },
          body: JSON.stringify({ member_id: selectedMemberId }),
        }
      );

      const data = await response.json();

      if (response.ok && data.successmsg) {
        setMembers((prev) => prev.filter((m) => m._id !== selectedMemberId));
        setAlertMsg(data.successmsg);
        setVariant("success");
        setShowAlert(true);
      } else if (data.alertmsg || data.errmsg) {
        setAlertMsg(data.alertmsg || data.errmsg);
        setVariant(data.alertmsg ? "warning" : "error");
        setShowAlert(true);
      }
    } catch (error) {
      console.error("Remove member error:", error);
      setAlertMsg("Failed to remove member. Please try again.");
      setVariant("error");
      setShowAlert(true);
    }
    setLoading(false);
  };

  const accountType = sessionStorage.getItem("type") || sessionStorage.getItem("role");
  const recruiterUserType = sessionStorage.getItem("recruiterusertype");
  const companyUserType = sessionStorage.getItem("companyusertype");

  return (
    <>
      {accountType === 'candidate' ? <Candidatenavbar /> :
        (accountType === 'recruiter' || accountType === 'admin') && recruiterUserType === 'member' ? <RecruiterMemberNavbar /> :
          (accountType === 'recruiter' || accountType === 'admin') ? <Recruiternavbar /> :
            accountType === 'company' && companyUserType === 'member' ? <CompanyMemberNavbar /> :
              <Companynavbar />}
      <ToastNotification
        show={showAlert}
        onClose={() => {
          setShowAlert(false);
          setAlertMsg("");
          setVariant("");
        }}
        message={alertMsg}
        variant={variant}
      />

      {/* ─── Split Background Layout ─── */}
      <div className="members-page-wrapper">
        {/* Dark Blue Hero Section */}
        <div className="members-hero-section">
          <div className="hero-deco-1" />
          <div className="hero-deco-2" />

          <h2 className="members-hero-title">
            Meet Our <span>Team</span>
          </h2>
          <div className="hero-title-divider" />
          <p className="members-hero-subtitle">
            Manage your organization's members, roles, and collaborative permissions in one unified dashboard.
          </p>
        </div>

        {/* Content Section (overlaps hero) */}
        <div className="members-content-container">
          {!hasMembers ? (
            <div className="text-center py-5">
              <Card className="empty-members-card p-5 mx-auto border-0">
                <div className="empty-icon-wrap">
                  <FaUser size={36} color="#cbd5e1" />
                </div>
                <h4 style={{ color: '#1e293b', fontWeight: '700', marginBottom: '10px' }}>No Members Yet</h4>
                <p className="mb-4" style={{ color: '#64748b', fontSize: '1rem' }}>Start building your team by adding your first member today.</p>
                <a href="/addamember" className="btn add-member-btn-hero">
                  Add Team Member
                </a>
              </Card>
            </div>
          ) : (
            <div className="row g-4">
              {members.map((member) => (
                <div className="col-12 col-sm-6 col-md-4 col-lg-3" key={member._id}>
                  <Card className="professional-member-card">
                    {/* Header Banner */}
                    <div className="card-header-banner">
                      <div className="banner-deco" />
                    </div>

                    <Card.Body className="member-card-body">
                      {/* Avatar */}
                      <div className="member-avatar-wrap">
                        {member.name ? member.name.charAt(0).toUpperCase() : <FaUser />}
                      </div>

                      <h5 className="member-name">
                        {member.name || "Team Member"}
                      </h5>
                      <p className="member-designation">
                        {member.job_designation || "Executive"}
                      </p>

                      <div className="member-contact-info">
                        <div className="contact-item">
                          <FaPhone className="contact-icon" size={12} />
                          <span>{member.phone_no || "No Phone"}</span>
                        </div>
                        <div className="contact-item">
                          <FaVenusMars className="contact-icon" size={12} />
                          <span>{member.gender || "Not Set"}</span>
                        </div>
                      </div>

                      <div className="status-badge-wrap">
                        <span className={`status-badge-custom ${member.status ? 'status-active' : 'status-pending'}`}>
                          {member.status ? "ACTIVE" : "PENDING"}
                        </span>
                      </div>

                      <Button
                        variant="none"
                        className="remove-member-btn"
                        onClick={() => handleRemoveClick(member._id)}
                        disabled={loading}
                      >
                        <FaTrashAlt className="me-2" size={13} /> Remove Member
                      </Button>
                    </Card.Body>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* MUI Confirmation Dialog */}
      <Dialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        PaperProps={{
          style: {
            borderRadius: "12px",
            padding: "8px",
          },
        }}
      >
        <DialogTitle style={{ fontWeight: "600" }}>Remove Team Member</DialogTitle>
        <DialogContent>
          <DialogContentText style={{ color: "#504c4cff" }}>
            Are you sure you want to remove this member? This action is <strong>permanent</strong> and they will lose all access.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenConfirm(false)}
            variant="secondary"
            className="me-2"
            style={{ textTransform: "none", backgroundColor: '#6c757d', color: 'white', border: 'none' }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmRemoveMember}
            className="small-btn"
            style={{ borderRadius: "8px", textTransform: "none", minWidth: "140px", backgroundColor: '#dc3545', border: 'none', color: 'white' }}
          >
            {loading ? "Processing..." : "Yes, Remove Member"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ViewMembers;
