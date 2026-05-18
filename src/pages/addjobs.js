import Companynavbar from '../components/companynavbar';
import Recruiternavbar from '../components/recruiternavbar';
import { Button, Col, Form, Row, FloatingLabel } from 'react-bootstrap';
import Footer from '../components/footer';
import { useNavigate } from 'react-router-dom';
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import ToastNotification from "../components/ToastNotification";
import { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../App.css';
import './AddJob.css';
import { LuBriefcase, LuBuilding, LuMapPin, LuClock, LuFileText, LuCircleCheck, LuSend, LuArrowLeft, LuChevronRight, LuGraduationCap } from 'react-icons/lu';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
} from "@mui/material";

function AddJobPost() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    jobtitle: '',
    companyname: '',
    ctc: '',
    workmode: '',
    noticeperiod: '',
    timings: '',
    location: '',
    gender: '',
    agelimit: '',
    abouttherole: '',
    keyresponsibilities: '',
    requiredexperience: '',
    overallexperience: '',
    musthaverequirements: '',
    goodtohaverequirements: '',
    qualifications: '',
    companywebsite: '',
    companyemail: '',
    type: sessionStorage.getItem("type"),
    id: sessionStorage.getItem("id"),
  });

  const [openConfirm, setOpenConfirm] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState("success");
  const [loading, setLoading] = useState(false);
  const [alertmessage, setAlertmessage] = useState("");
  const [variant, setVariant] = useState("");
  const [ifResponse, setIfResponse] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFormSubmit = (e) => {
    e.preventDefault();

    // Mandatory field validation for critical job posting fields
    if (!formData.jobtitle || !formData.companyname || !formData.ctc || !formData.workmode || !formData.location || !formData.abouttherole || !formData.keyresponsibilities || !formData.qualifications) {
      setAlertSeverity("warning");
      setAlertMessage("Please fill all required fields before posting the job.");
      setShowAlert(true);
      window.scrollTo(0, 0);
      return;
    }

    setOpenConfirm(true);
  };

  const confirmSubmit = async () => {
    setOpenConfirm(false);
    setLoading(true);

    const payload = {
      data: {
        id: sessionStorage.getItem("id"),
        role: sessionStorage.getItem("type"), // The backend expects 'company' or 'recruiter' here
        type: sessionStorage.getItem("type"),
        ...formData
      }
    };

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/postajob/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${sessionStorage.getItem("authtoken")}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setAlertSeverity("success");
        setAlertMessage(result.successmsg || "Job posted successfully!");
        setShowAlert(true);
        setTimeout(() => {
          navigate(
            sessionStorage.getItem("type") === "recruiter"
              ? "/recruiterhome"
              : "/companyhome"
          );
        }, 2000);
      } else {
        setAlertSeverity("error");
        setAlertMessage(result.errmsg || "Something went wrong");
        setShowAlert(true);
      }
    } catch (err) {
      setAlertSeverity("error");
      setAlertMessage("Server error. Please try again.");
      setShowAlert(true);
    }
    setLoading(false);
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
        show={ifResponse}
        onClose={() => {
          setIfResponse(false);
          setVariant("");
          setAlertmessage("");
        }}
        message={alertmessage}
        variant={variant}
      />
      {showAlert && (
        <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, width: '90%', maxWidth: '600px' }}>
          <Alert severity={alertSeverity} onClose={() => setShowAlert(false)} variant="filled">
            {alertMessage}
          </Alert>
        </div>
      )}

      <div className="add-job-container">
        <div className="add-job-card">
          <div className="add-job-header">
            <h2 className="add-job-title">Post a New Role</h2>
            <p className="add-job-subtitle">Fill in the details below to attract top talent to your team.</p>
          </div>
          
          <div className="add-job-body">
            <Form onSubmit={handleFormSubmit}>

              {/* Basic Details */}
              <div className="premium-form-section">
                <h4 className="section-premium-title"><LuBriefcase color="#6366f1" /> Basic Details</h4>
                <Row>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingJobTitle" label="Job Title" className="premium-floating mb-3">
                      <Form.Control name="jobtitle" onChange={handleChange} placeholder="Job Title" required />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingCompany" label="Company Name" className="premium-floating mb-3">
                      <Form.Control name="companyname" onChange={handleChange} placeholder="Company Name" required />
                    </FloatingLabel>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingCTC" label="CTC (e.g., 15-20 LPA)" className="premium-floating mb-3">
                      <Form.Control name="ctc" onChange={handleChange} placeholder="CTC" required />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingWorkMode" label="Work Mode (e.g., Remote / On-site)" className="premium-floating mb-3">
                      <Form.Control name="workmode" onChange={handleChange} placeholder="Work Mode" required />
                    </FloatingLabel>
                  </Col>
                </Row>
              </div>

              {/* Job Logistics */}
              <div className="premium-form-section">
                <h4 className="section-premium-title"><LuClock color="#6366f1" /> Job Logistics</h4>
                <Row>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingNotice" label="Notice Period (e.g., 30 Days)" className="premium-floating mb-3">
                      <Form.Control name="noticeperiod" onChange={handleChange} placeholder="Notice Period" />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingTimings" label="Timings (e.g., 9 AM - 6 PM)" className="premium-floating mb-3">
                      <Form.Control name="timings" onChange={handleChange} placeholder="Timings" />
                    </FloatingLabel>
                  </Col>
                </Row>
                
                <FloatingLabel controlId="floatingLocation" label="Location" className="premium-floating mb-3">
                  <Form.Control name="location" onChange={handleChange} placeholder="Location" required />
                </FloatingLabel>
                
                <Row>
                  <Col md={4}>
                    <FloatingLabel controlId="floatingGender" label="Gender Preference" className="premium-floating mb-3">
                      <Form.Control name="gender" onChange={handleChange} placeholder="Gender" />
                    </FloatingLabel>
                  </Col>
                  <Col md={4}>
                    <FloatingLabel controlId="floatingAge" label="Age Limit" className="premium-floating mb-3">
                      <Form.Control name="agelimit" onChange={handleChange} placeholder="Age Limit" />
                    </FloatingLabel>
                  </Col>
                  <Col md={4}>
                    <FloatingLabel controlId="floatingExp" label="Overall Experience" className="premium-floating mb-3">
                      <Form.Control name="overallexperience" onChange={handleChange} placeholder="Experience" />
                    </FloatingLabel>
                  </Col>
                </Row>
              </div>

              {/* Role Description */}
              <div className="premium-form-section">
                <h4 className="section-premium-title"><LuFileText color="#6366f1" /> Role Description</h4>
                <FloatingLabel controlId="floatingAbout" label="About the Role" className="premium-floating mb-3">
                  <Form.Control as="textarea" style={{ height: '100px' }} name="abouttherole" onChange={handleChange} placeholder="About the Role" required />
                </FloatingLabel>
                
                <FloatingLabel controlId="floatingResp" label="Key Responsibilities" className="premium-floating mb-3">
                  <Form.Control as="textarea" style={{ height: '100px' }} name="keyresponsibilities" onChange={handleChange} placeholder="Responsibilities" required />
                </FloatingLabel>
              </div>

              {/* Requirements & Qualifications */}
              <div className="premium-form-section">
                <h4 className="section-premium-title"><LuCircleCheck color="#6366f1" /> Requirements & Qualifications</h4>
                <Row>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingMustHave" label="Must Have Skills" className="premium-floating mb-3">
                      <Form.Control name="musthaverequirements" onChange={handleChange} placeholder="Must Have Skills" />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingGoodToHave" label="Good to Have Skills" className="premium-floating mb-3">
                      <Form.Control name="goodtohaverequirements" onChange={handleChange} placeholder="Good to Have Skills" />
                    </FloatingLabel>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingReqExp" label="Required Experience" className="premium-floating mb-3">
                      <Form.Control name="requiredexperience" onChange={handleChange} placeholder="Required Experience" />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingQual" label="Qualifications" className="premium-floating mb-3">
                      <Form.Control name="qualifications" onChange={handleChange} placeholder="Qualifications" required />
                    </FloatingLabel>
                  </Col>
                </Row>
              </div>

              {/* Company Info */}
              <div className="premium-form-section">
                <h4 className="section-premium-title"><LuBuilding color="#6366f1" /> Company Info</h4>
                <Row>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingWebsite" label="Company Website" className="premium-floating mb-3">
                      <Form.Control name="companywebsite" onChange={handleChange} placeholder="Company Website" />
                    </FloatingLabel>
                  </Col>
                  <Col md={6}>
                    <FloatingLabel controlId="floatingEmail" label="Company Email" className="premium-floating mb-3">
                      <Form.Control name="companyemail" onChange={handleChange} placeholder="Company Email" />
                    </FloatingLabel>
                  </Col>
                </Row>
              </div>

              {/* Submit Actions */}
              <div className="form-actions-wrapper">
                <Button
                  className="cancel-job-btn"
                  type="button"
                  onClick={() =>
                    navigate(
                      sessionStorage.getItem('role') === 'recruiter'
                        ? '/recruiterhome'
                        : '/companyhome'
                    )
                  }
                >
                  <LuArrowLeft size={18} /> Cancel
                </Button>
                <Button className="submit-job-btn" type="submit" disabled={loading}>
                  {loading ? "Processing..." : <><LuSend size={18} /> Post Job</>}
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </div>

      <Footer />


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
        <DialogTitle style={{ fontWeight: "600" }}>Confirm Job Post</DialogTitle>
        <DialogContent>
          <DialogContentText style={{ color: "#504c4cff" }}>
            Are you sure you want to post this job with the provided details?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenConfirm(false)}
            variant="secondary"
            className="me-2"
            style={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmSubmit}
            className="small-btn submit-btn"
            style={{ borderRadius: "8px", textTransform: "none", minWidth: "120px" }}
          >
            Yes, Post Job
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default AddJobPost;