import Recruiternavbar from '../components/recruiternavbar';
import { useEffect, useState, useRef } from 'react';
import Footer from '../components/footer';
import Alert from 'react-bootstrap/Alert';
import TrackUserHistory from '../components/trackuserhistory';
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import ToastNotification from "../components/ToastNotification";
import { useLocation } from 'react-router-dom';
import image from '../images/gender neutral profile picture.png';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons';
import { 
  FiUser, FiBriefcase, FiTag, FiMail, FiPhone, FiMapPin, FiMap 
} from "react-icons/fi";
import { FaVenusMars } from "react-icons/fa";
import '../Recruiter.css';

function RecruiterProfile() {
  const [formData, setFormData] = useState({});
  const [editingField, setEditingField] = useState(null);
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const pfpInputRef = useRef(null);
  const location = useLocation();
  const [ifRecruiterProfileResponse, setIfRecruiterProfileResponse] =
    useState(false);
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    async function fetchData() {
      try {
        console.log('DEBUG: Fetching profile from:', `${API_BASE_URL}/ritehyre/recruiter/profile/`);
        console.log('DEBUG: recruiterid:', sessionStorage.getItem('id'));
        const response = await fetch(`${API_BASE_URL}/ritehyre/recruiter/profile/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Token ' + sessionStorage.getItem('authtoken'),
          },
          body: JSON.stringify({ recruiterid: sessionStorage.getItem('id') }),
        });

        const res = await response.json();
        console.log('Profile API response:', res);

        if (!response.ok) {
          const errorMsg = response.status === 401 
            ? "Session expired. Please logout and login again." 
            : res.errmsg || res.detail || "Failed to load profile details.";
          setAlertMessage(errorMsg);
          setVariant('danger');
          setIfRecruiterProfileResponse(true);
          return;
        }

        if (res.errmsg) {
          setAlertMessage(res.errmsg);
          setVariant('danger');
          setIfRecruiterProfileResponse(true);
        } else {

          setFormData({
            name: res.name || '',
            gender: res.gender || '',
            company_name: res.company_name || '',
            company_type: res.company_type || '',
            company_address: res.company_address || '',
            job_designation: res.job_designation || '',
            email: res.email || '',
            phone_no: res.phone_no || '',
            address: res.address || '',
            city: res.city || '',
            state: res.state || '',
            zip_code: res.zip_code || '',
          });
          if (res.image) {
            setProfileImage(`${API_BASE_URL}/ritehyre/displayprofilepicture/?filename=${encodeURIComponent(res.image)}`);
          }
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setAlertMessage('Failed to load profile');
        setVariant('danger');
        setIfRecruiterProfileResponse(true);
      }
    }

    fetchData();
  }, []);

  const fields = [
    ['name', 'Name', false, <FiUser />, true],
    ['gender', 'Gender', false, <FaVenusMars />, true],
    ['company_name', 'Company Name', false, <FiBriefcase />, true],
    ['company_type', 'Company Type', false, <FiBriefcase />, true],
    ['company_address', 'Company Address', true, <FiMapPin />, true],
    ['job_designation', 'Designation', false, <FiTag />, true],
    ['email', 'Email', false, <FiMail />, false],
    ['phone_no', 'Phone Number', false, <FiPhone />, false],
    ['address', 'Address', true, <FiMapPin />, true],
    ['city', 'City', false, <FiMapPin />, true],
    ['state', 'State', false, <FiMapPin />, true],
    ['zip_code', 'Zip Code', false, <FiMap />, true],
  ];

  const handleSave = async (field) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/ritehyre/editrecruiterprofile/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify({
            id: sessionStorage.getItem("id"), // ✅ REQUIRED
            field: field,                           // ✅ REQUIRED
            value: formData[field],                 // ✅ REQUIRED
          }),
        }
      );

      const data = await res.json();

      if (data.successmsg) {
        setVariant("success");
        setAlertMessage(data.successmsg);
        setEditingField(null);
      } else if (data.alertmsg) {
        setVariant("warning");
        setAlertMessage(data.alertmsg);
      } else {
        setVariant("danger");
        setAlertMessage(data.errmsg || "Update failed");
      }
    } catch (err) {
      setVariant("danger");
      setAlertMessage("Server error while saving");
    }
  };


  const handlePfpUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    formData.append("phonenumber", sessionStorage.getItem('id'));
    formData.append("role", "recruiter");

    try {
      const res = await fetch(`${API_BASE_URL}/ritehyre/uploadimage/`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setVariant("success");
        setAlertMessage("Profile picture updated successfully!");
        setProfileImage(`${API_BASE_URL}/ritehyre/displayprofilepicture/?filename=${encodeURIComponent(data.image)}`);
      } else {
        setVariant("danger");
        setAlertMessage(data.errmsg || "Failed to upload image");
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
        show={ifRecruiterProfileResponse}
        onClose={() => {
          setIfRecruiterProfileResponse(false);
          setVariant("");
          setAlertMessage("");
        }}
        message={alertMessage}
        variant={variant}
      />
      {/* {alertMessage && <Alert variant={variant} className="m-2">{alertMessage}</Alert>} */}

      <div className="recruiter-profile-page">
        <h2 className="recruiter-title">Recruiter Profile</h2>

        <Card className="recruiter-profile-card">
          <div className="text-center mb-3">
            <div
              className="recruiter-profile-img-wrapper"
              style={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }}
              onClick={() => pfpInputRef.current.click()}
            >
              <img src={profileImage || image} alt="profile" className="recruiter-profile-img" />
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
              ref={pfpInputRef}
              style={{ display: "none" }}
              accept="image/*"
              onChange={handlePfpUpload}
            />
          </div>

          <Form>
            {fields.map(([key, label, isTextarea, icon, isEditable]) => (
              <Form.Group as={Row} className="mb-4 align-items-center" key={key}>
                <Col sm={4}>
                  <Form.Label className="recruiter-label mb-0 d-flex align-items-center">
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
                          onChange={(e) =>
                            setFormData({ ...formData, [key]: e.target.value })
                          }
                          className={`recruiter-input ${editingField === key ? 'editing' : ''}`}
                        />
                      ) : (
                        <Form.Control
                          type="text"
                          value={formData[key] || ''}
                          readOnly={editingField !== key}
                          onChange={(e) =>
                            setFormData({ ...formData, [key]: e.target.value })
                          }
                          className={`recruiter-input ${editingField === key ? 'editing' : ''}`}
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
      </div>

      <Footer />
      <TrackUserHistory
        type={sessionStorage.getItem('type') || sessionStorage.getItem('role')}
        id={sessionStorage.getItem('id')}
        pathname={location.pathname}
        event="login"
      />
    </>
  );
}

export default RecruiterProfile;
