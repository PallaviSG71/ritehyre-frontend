import Navbar from '../components/Navbar';
import Button from 'react-bootstrap/Button';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Footer from '../components/footer';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PasswordInput from "../components/PasswordInput";
import ToastNotification from "../components/ToastNotification";
import 'bootstrap/dist/css/bootstrap.min.css';
import '../App.css';

function PersonalInfo() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  /* ================= STATE ================= */
  const [previewURL, setPreviewURL] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');

  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [imageMessage, setImageMessage] = useState('');
  const [password, setPassword] = useState("");
  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [ifPersonalInfoResponse, setIfPersonalInfoResponse] = useState(false);
  const [ifImgUploadResponse, setIfImgUploadResponse] = useState(false);

  /* ================= INIT ================= */
  useEffect(() => {
    setEmail(sessionStorage.getItem("candidateemail") || '');
    const savedProfile = sessionStorage.getItem('candidateprofilepicture');
    if (savedProfile) setPreviewURL(savedProfile);
  }, []);

  /* ================= IMAGE HANDLERS ================= */
  const handleChooseImage = () => fileInputRef.current.click();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setProfilePicture(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewURL(reader.result);
    reader.readAsDataURL(file);
  };

  const handleImgSubmit = async () => {
    if (!profilePicture) {
      setImageMessage("Please select a profile picture first.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("image", profilePicture);
      formData.append("imagename", profilePicture.name);
      formData.append("imagetype", profilePicture.type);
      formData.append("phonenumber", sessionStorage.getItem("id"));

      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/uploadimage/",
        { method: "POST", body: formData }
      );

      const data = await response.json();

      if (response.ok) {
        sessionStorage.setItem("candidateprofilepicture", data.image);
        setImageMessage(data.successmsg || "Profile picture uploaded successfully.");
      } else {
        setImageMessage(data.errmsg || "Failed to upload profile picture.");
        setIfImgUploadResponse(true);
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch {
      setImageMessage("Error uploading profile picture. Try again later.");
      setIfImgUploadResponse(true);
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  /* ================= FORM HANDLER ================= */
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (!previewURL) {
      alert("Please upload your profile picture first.");
      return;
    }

    if (
      !firstName ||
      !lastName ||
      !age ||
      !gender ||
      !email ||
      !password ||
      !address ||
      !city ||
      !state ||
      !zip
    ) {
      alert("Please fill all the fields.");
      return;
    }

    const data = {
      name: firstName,
      lastname: lastName,
      age,
      gender,
      email,
      password,
      address,
      city,
      state,
      zip,
      phonenumber: sessionStorage.getItem("candidatephonenumber"),
      resume: sessionStorage.getItem("candidateresume"),
      profilepicture: sessionStorage.getItem("candidateprofilepicture"),
    };

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/personalinfoupload/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data }),
        }
      );

      const responseData = await response.json();
      window.scrollTo(0, 0);

      if (response.ok) {
        setAlertMessage(responseData.successmsg || "Details saved successfully.");
        setVariant("success");
        setIfPersonalInfoResponse(true);
        sessionStorage.setItem("authtoken", responseData.authtoken);
        sessionStorage.setItem("djangoid", responseData.user_id);
      } else {
        setAlertMessage(responseData.errmsg || "Failed to save details.");
        setVariant("danger");
        setIfPersonalInfoResponse(true);
      }
    } catch {
      setAlertMessage("Error submitting the form. Please try again later.");
      setVariant("danger");
      setIfPersonalInfoResponse(true);
    }
  };

  /* ================= NAVIGATION ================= */
  const handleNext = () => navigate('/educationinfo');

  /* ================= UI ================= */
  return (
    <>
      <Navbar />
      <ToastNotification
        show={ifPersonalInfoResponse || ifImgUploadResponse}
        onClose={() => {
          setIfPersonalInfoResponse(false);
          setIfImgUploadResponse(false);
          setVariant("");
          setAlertMessage("");
        }}
        message={alertMessage}
        variant={variant}
      />
      <div className="register-page">
        <div className="register-card">
          <h2 className="register-title">Personal Details</h2>

          {/* ===== PROFILE PICTURE ===== */}
          <div className="text-center mb-3">
            {previewURL ? (
              <img
                src={previewURL}
                alt="Profile Preview"
                style={{ width: '120px', height: '120px', borderRadius: '50%' }}
              />
            ) : (
              <p>Upload a clear profile picture.</p>
            )}

            <input
              type="file"
              ref={fileInputRef}
              hidden
              accept="image/*"
              onChange={handleImageChange}
            />

            <div className="mt-2">
              <Button className="small-btn next-btn" onClick={handleChooseImage}>
                Choose Image
              </Button>
              <Button className="small-btn submit-btn ms-2" onClick={handleImgSubmit}>
                Upload
              </Button>
            </div>

            {imageMessage && <p className="mt-2">{imageMessage}</p>}
          </div>

          <Form onSubmit={handleFormSubmit}>
            <h5 className="section-title">Candidate Details</h5>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Label>First Name</Form.Label>
                <Form.Control onChange={(e) => setFirstName(e.target.value)} required />
              </Col>
              <Col md={6}>
                <Form.Label>Last Name</Form.Label>
                <Form.Control onChange={(e) => setLastName(e.target.value)} required />
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Label>Age</Form.Label>
                <Form.Control type="number" onChange={(e) => setAge(e.target.value)} required />
              </Col>
              <Col md={6}>
                <Form.Label>Gender</Form.Label>
                <Form.Select onChange={(e) => setGender(e.target.value)} required>
                  <option value="">Select</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Others</option>
                </Form.Select>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Label>Email</Form.Label>
                <Form.Control value={email} readOnly />
              </Col>
              <Col md={6}>
                <Form.Label>Password</Form.Label>
                <PasswordInput
                  value={password}
                  onChange={setPassword}
                  setValid={setIsPasswordValid}
                />
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control onChange={(e) => setAddress(e.target.value)} required />
            </Form.Group>

            <Row className="mb-3">
              <Col md={4}>
                <Form.Label>City</Form.Label>
                <Form.Control onChange={(e) => setCity(e.target.value)} required />
              </Col>
              <Col md={4}>
                <Form.Label>State</Form.Label>
                <Form.Select defaultValue="Choose..." onChange={(e) => setState(e.target.value)} required>
                  <option>...</option>
                  <option>Andhra Pradesh</option>
                  <option>Arunachal Pradesh</option>
                  <option>Assam</option>
                  <option>Bihar</option>
                  <option>Chandigarh</option>
                  <option>Chattisgarh</option>
                  <option>Goa</option>
                  <option>Gujarat</option>
                  <option>Haryana</option>
                  <option>Himachal Pradesh</option>
                  <option>Jharkhand</option>
                  <option>Jammu & Kashmir</option>
                  <option>Karnataka</option>
                  <option>Kerala</option>
                  <option>Madhya Pradesh</option>
                  <option>Maharashtra</option>
                  <option>Manipur</option>
                  <option>Meghalaya</option>
                  <option>Mizoram</option>
                  <option>Nagaland</option>
                  <option>Odisha</option>
                  <option>Punjab</option>
                  <option>Rajasthan</option>
                  <option>Sikkim</option>
                  <option>Tamil Nadu</option>
                  <option>Telangana</option>
                  <option>Tripura</option>
                  <option>Uttarakhand</option>
                  <option>Uttar Pradesh</option>
                  <option>West Bengal</option>
                </Form.Select>
              </Col>
              <Col md={4}>
                <Form.Label>Zip</Form.Label>
                <Form.Control onChange={(e) => setZip(e.target.value)} required />
              </Col>
            </Row>

            <div className="d-flex justify-content-center gap-3 mt-4">
              <Button className="small-btn submit-btn" type="submit" disabled={!isPasswordValid}>
                Submit
              </Button>
              <Button className="small-btn next-btn" onClick={handleNext}>
                Next
              </Button>
            </div>
          </Form>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default PersonalInfo;
