import Companynavbar from '../components/companynavbar';
import Recruiternavbar from '../components/recruiternavbar';
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import { useEffect, useState, useRef } from 'react';
import Footer from '../components/footer';
import Alert from 'react-bootstrap/Alert';
import TrackUserHistory from '../components/trackuserhistory';
import { useLocation } from 'react-router-dom';
import image from '../images/gender neutral profile picture.png';
import ToastNotification from "../components/ToastNotification";
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { 
  FiUser, FiBriefcase, FiTag, FiInfo, FiGlobe, 
  FiMail, FiPhone, FiShare2, FiMapPin, FiMap 
} from "react-icons/fi";
import '../Company.css';

function CompanyProfile() {
  const [formData, setFormData] = useState({});
  const [editingField, setEditingField] = useState(null);
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('danger');

  const [panVerified, setPanVerified] = useState(null);
  const [gstVerified, setGstVerified] = useState(null);
  const [dinVerified, setDinVerified] = useState(null);
  const [cinVerified, setCinVerified] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [ifCheckDocmentStatusResponse, setIfCheckDocmentStatusResponse] = useState(false);
  const [panverifiedResponse, setPanVerifiedResponse] = useState(false);
  const [gstverifiedResponse, setGstVerifiedResponse] = useState(false);
  const [dinverifiedResponse, setDinVerifiedResponse] = useState(false);
  const [cinverifiedResponse, setCinVerifiedResponse] = useState(false);
  const [ifProfileResponse, setIfProfileResponse] = useState(false);
  const logoInputRef = useRef(null);

  const location = useLocation();
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    fetchProfile();
    checkDocumentStatus();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/companyprofile/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
        },
        body: JSON.stringify({ companyid: sessionStorage.getItem('id') })
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = response.status === 401 
          ? "Session expired. Please logout and login again." 
          : data.errmsg || data.detail || "Failed to load company profile.";
        setAlertMessage(errorMsg);
        setVariant("danger");
        setIfProfileResponse(true);
        return;
      }

      if (data.errmsg) {
        setVariant("danger");
        setAlertMessage(data.errmsg);
        setIfProfileResponse(true);
      } else {
        const details = data.company_details || {};
        setFormData({
          name: details.name || "",
          companyname: details.companyname || "",
          designation: details.designation || "",
          aboutcompany: details.aboutcompany || "",
          industrysector: details.industrysector || "",
          companywebsite: details.companywebsite || "",
          contactemail: details.contactemail || "",
          phonenumber: details.phonenumber || "",
          socialmediaurl: details.socialmediaurl || "",
          city: details.city || "",
          zipcode: details.zipcode || "",
        });
        if (details.image) {
          setProfileImage(`${API_BASE_URL}/ritehyre/displayprofilepicture/?filename=${encodeURIComponent(details.image)}`);
        }
      }
    } catch {
      setVariant("danger");
      setAlertMessage("Failed to load company profile");
      setIfProfileResponse(true);
    }
  };

  const checkDocumentStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/checkdocumentstatus/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Token " + sessionStorage.getItem("authtoken"),
        },
        body: JSON.stringify({
          id: sessionStorage.getItem('id'),
          type: sessionStorage.getItem('type') || sessionStorage.getItem('role'),
        }),
      });

      const data = await response.json();

      if (data.verified_documents) {
        data.verified_documents.forEach(item => {
          if (item.document === "pan") setPanVerified(true);
          if (item.document === "gst") setGstVerified(true);
          if (item.document === "din") setDinVerified(true);
          if (item.document === "cin") setCinVerified(true);
        });
      }

      if (data.unverified_or_invalid_documents) {
        data.unverified_or_invalid_documents.forEach(item => {
          if (item.document === "pan") setPanVerified(false);
          if (item.document === "gst") setGstVerified(false);
          if (item.document === "din") setDinVerified(false);
          if (item.document === "cin") setCinVerified(false);
        });
      }
    } catch { }
  };

  const verifyDocument = async (doc) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/verifydocuments/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Token " + sessionStorage.getItem("authtoken"),
        },
        body: JSON.stringify({ id: sessionStorage.getItem('id'), document: doc }),
      });

      const data = await response.json();

      if (data.successmsg) {
        setVariant("success");
        setAlertMessage(data.successmsg);

        if (doc === "pan") setPanVerified(true);
        if (doc === "gst") setGstVerified(true);
        if (doc === "director_identification_number") setDinVerified(true);
        if (doc === "corporate_identification_number") setCinVerified(true);
      } else {
        setVariant("danger");
        setAlertMessage(data.errmsg);
      }
    } catch { }
  };

  const fields = [
    ['name', 'Name', false, <FiUser />, true],
    ['companyname', 'Company Name', false, <FiBriefcase />, true],
    ['designation', 'Designation', false, <FiTag />, true],
    ['aboutcompany', 'About Company', true, <FiInfo />, true],
    ['industrysector', 'Industry Sector', false, <FiBriefcase />, true],
    ['companywebsite', 'Company Website', false, <FiGlobe />, true],
    ['contactemail', 'Contact Email', false, <FiMail />, false],
    ['phonenumber', 'Phone Number', false, <FiPhone />, false],
    ['socialmediaurl', 'Social Media URL', false, <FiShare2 />, true],
    ['city', 'City', false, <FiMapPin />, true],
    ['zipcode', 'Zip Code', false, <FiMap />, true]
  ];

  const handleSave = async (key) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/companyprofile/update/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
        },
        body: JSON.stringify({
          companyid: sessionStorage.getItem('id'),
          [key]: formData[key]
        })
      });

      const res = await response.json();
      if (res.success) {
        setVariant("success");
        setAlertMessage(res.success);
        setEditingField(null);
      } else {
        setVariant("danger");
        setAlertMessage(res.errmsg || "Update failed");
      }
    } catch {
      setVariant("danger");
      setAlertMessage("Update failed due to server error");
    }
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    formData.append("phonenumber", sessionStorage.getItem('id'));
    formData.append("role", "company");

    try {
      const res = await fetch(`${API_BASE_URL}/ritehyre/uploadimage/`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setVariant("success");
        setAlertMessage("Company logo updated successfully!");
        setProfileImage(`${API_BASE_URL}/ritehyre/displayprofilepicture/?filename=${encodeURIComponent(data.image)}`);
      } else {
        setVariant("danger");
        setAlertMessage(data.errmsg || "Failed to upload logo");
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (err) {
      setVariant("danger");
      setAlertMessage("Server error during upload");
      setTimeout(() => window.location.reload(), 1500);
    }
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
        show={
          ifCheckDocmentStatusResponse ||
          panverifiedResponse ||
          gstverifiedResponse ||
          dinverifiedResponse ||
          cinverifiedResponse ||
          ifProfileResponse
        }
        onClose={() => {
          setIfCheckDocmentStatusResponse(false);
          setPanVerifiedResponse(false);
          setGstVerifiedResponse(false);
          setDinVerifiedResponse(false);
          setCinVerifiedResponse(false);
          setIfProfileResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={
          panverifiedResponse ? "Pan Number Verified Successfully." :
            gstverifiedResponse ? "GST Number Verified Successfully." :
              dinverifiedResponse ? "Director Identification Number Verified Successfully." :
                cinverifiedResponse ? "Corporate Identification Number Verified Successfully." :
                  alertMessage
        }
        variant={
          panverifiedResponse || gstverifiedResponse || dinverifiedResponse || cinverifiedResponse
            ? "success"
            : variant
        }
      />
      <div className="company-profile-page">
        <h2 className="company-title">Company Profile</h2>

        <div className="company-profile-page-div">
          <Card className="company-profile-card">
            <div className="text-center position-relative">
              <div
                className="company-profile-img-wrapper"
                style={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }}
                onClick={() => logoInputRef.current.click()}
              >
                <img src={profileImage || image} alt="profile" className="company-profile-img" />
                <div className="avatar-add" style={{
                  position: 'absolute',
                  bottom: '5px',
                  right: '5px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  borderRadius: '50%',
                  width: '25px',
                  height: '25px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px'
                }}>+</div>
              </div>
              <input
                type="file"
                ref={logoInputRef}
                style={{ display: "none" }}
                accept="image/*"
                onChange={handleLogoUpload}
              />
            </div>

            <Form>
              {fields.map(([key, label, isTextarea, icon, isEditable]) => (
                <Form.Group as={Row} className="mb-4 align-items-center" key={key}>
                  <Col sm={4}>
                    <Form.Label className="company-label mb-0 d-flex align-items-center">
                      <span className="me-2 text-primary" style={{ fontSize: '1.1rem' }}>{icon}</span>
                      {label}
                    </Form.Label>
                  </Col>
                  <Col sm={8}>
                    <div className="d-flex align-items-center gap-3">
                      <div className="flex-grow-1 w-100">
                        {isTextarea ? (
                          <Form.Control
                            as="textarea"
                            rows={3}
                            value={formData[key] || ''}
                            readOnly={editingField !== key}
                            onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                            className={`company-input ${editingField === key ? 'editing' : ''}`}
                          />
                        ) : (
                          <Form.Control
                            type="text"
                            value={formData[key] || ''}
                            readOnly={editingField !== key}
                            onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                            className={`company-input ${editingField === key ? 'editing' : ''}`}
                          />
                        )}
                      </div>

                      {isEditable && (
                        <div className="d-flex align-items-center gap-2">
                          {editingField === key ? (
                            <>
                              <Button
                                variant="success"
                                size="sm"
                                className="px-3"
                                onClick={() => handleSave(key)}
                              >
                                Save
                              </Button>
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                className="px-3"
                                onClick={() => setEditingField(null)}
                              >
                                Cancel
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="none"
                              className="edit-btn-outline p-0"
                              onClick={() => setEditingField(key)}
                              style={{ border: 'none', background: 'transparent', fontSize: '1.2rem', color: '#64748b' }}
                            >
                              <FontAwesomeIcon icon={faPenToSquare} size="sm" />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </Col>
                </Form.Group>
              ))}
            </Form>
          </Card>

          <Card className="verify-wrapper-card">
            <h4 className="verify-title">Verify these documents</h4>

            <div className="verify-grid">
              {[
                ["Corporate Identification Number (CIN)", cinVerified, "corporate_identification_number"],
                ["PAN Number", panVerified, "pan"],
                ["Director Identification Number (DIN)", dinVerified, "director_identification_number"],
                ["GST Number", gstVerified, "gst"]
              ].map(([label, status, code], i) => (
                <div className="verify-item" key={i}>
                  <span className="verify-label">{label}</span>

                  {status === true ? (
                    <span className="status verified">✔ Verified</span>
                  ) : (
                    <Button
                      className="verify-btn"
                      size="sm"
                      onClick={() => verifyDocument(code)}
                    >
                      Verify
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Footer />

        {/* Track User History */}
        <TrackUserHistory
          type={sessionStorage.getItem('type') || sessionStorage.getItem('role')}
          id={sessionStorage.getItem('id')}
          pathname={location.pathname}
          event="profile-view"
        />
      </div>
    </>
  );
}

export default CompanyProfile;
