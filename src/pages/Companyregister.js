import Navbar from '../components/Navbar';
import Footer from '../components/footer';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Alert from 'react-bootstrap/Alert';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ToastNotification from "../components/ToastNotification";
import 'bootstrap/dist/css/bootstrap.min.css';
import PasswordInput from "../components/PasswordInput";
import '../App.css';

function Companyregister() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [designation, setDesignation] = useState('');
  const [gender, setGender] = useState('');

  const [companyName, setCompanyName] = useState('');
  const [industrySector, setIndustrySector] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [socialMediaUrl, setSocialMediaUrl] = useState('');
  const [aboutCompany, setAboutCompany] = useState('');

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');

  const [panNumber, setPanNumber] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [DIN, setDIN] = useState('');
  const [CIN, setCIN] = useState('');

  const [password, setPassword] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [ifCompanyRegisterResponse, setIfCompanyRegisterResponse] =
    useState(false);
  const [variant, setVariant] = useState('');
  const [isPasswordValid, setIsPasswordValid] = useState(false);

  useEffect(() => {
    setEmail(sessionStorage.getItem('companyemail') || '');
    setPhoneNumber(sessionStorage.getItem('companyphonenumber') || '');
  }, []);

  const handleSubmit = async () => {
    // Mandatory field validation
    if (!name || !age || !designation || !gender || !companyName || !industrySector || !aboutCompany || !address || !city || !state || state === '...' || !zip || !panNumber || !gstNumber || !password) {
      setVariant('warning');
      setAlertMessage('Please fill all the required fields before submitting.');
      setIfCompanyRegisterResponse(true);
      window.scrollTo(0, 0);
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/ritehyre/companyregister/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          phone_no: phoneNumber,
          name,
          age,
          gender,
          designation,
          company_name: companyName,
          industry_sector: industrySector,
          company_website: companyWebsite,
          social_media_url: socialMediaUrl,
          about_company: aboutCompany,
          address,
          city,
          state,
          zip_code: zip,
          password,
          pan_number: panNumber,
          gst_number: gstNumber,
          director_identification_number: DIN,
          corporate_identification_number: CIN,
        }),
      });

      if (response.ok) {
        setVariant('success');
        setAlertMessage('Registration successful');
        setIfCompanyRegisterResponse(true);
        setTimeout(() => { navigate('/companylogin'); }, 2000);
      } else {
        setVariant('danger');
        setAlertMessage('Registration failed');
        setIfCompanyRegisterResponse(true);
      }
    } catch {
      setVariant('danger');
      setAlertMessage('Server error');
      setIfCompanyRegisterResponse(true);
    }
  };

  return (
    <>
      <Navbar />
      <ToastNotification
        show={ifCompanyRegisterResponse}
        onClose={() => {
          setIfCompanyRegisterResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />
      <div className="register-page">
        <div className="register-card">
          <h2 className="register-title">Company Registration</h2>

          {/* {alertMessage && <Alert variant={variant}>{alertMessage}</Alert>} */}

          <Form>

            {/* Representative */}
            <h5 className="section-title">Representative Details</h5>

            <div className="form-row two-col">
              <div>
                <Form.Label>Name</Form.Label>
                <Form.Control onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <Form.Label>Age</Form.Label>
                <Form.Control onChange={(e) => setAge(e.target.value)} required />
              </div>
            </div>

            <div className="form-row two-col">
              <div>
                <Form.Label>Designation</Form.Label>
                <Form.Control onChange={(e) => setDesignation(e.target.value)} required />
              </div>
              <div>
                <Form.Label>Gender</Form.Label>
                <Form.Select onChange={(e) => setGender(e.target.value)} required>
                  <option value="">Select</option>
                  <option>Female</option>
                  <option>Others</option>
                </Form.Select>
              </div>
            </div>

            {/* Company */}
            <h5 className="section-title">Company Details</h5>

            <div className="form-row two-col">
              <div>
                <Form.Label>Company Name</Form.Label>
                <Form.Control onChange={(e) => setCompanyName(e.target.value)} required />
              </div>

              <div>
                <Form.Label>Industry Sector</Form.Label>
                <Form.Control onChange={(e) => setIndustrySector(e.target.value)} required />
              </div>
            </div>

            <div className="form-row two-col">
              <div>
                <Form.Label>Company Website</Form.Label>
                <Form.Control onChange={(e) => setCompanyWebsite(e.target.value)} />
              </div>

              <div>
                <Form.Label>Social Media URL</Form.Label>
                <Form.Control onChange={(e) => setSocialMediaUrl(e.target.value)} />
              </div>
            </div>

            <div className="form-row">
              <Form.Label>About Company</Form.Label>
              <Form.Control as="textarea" rows={3} onChange={(e) => setAboutCompany(e.target.value)} required />
            </div>

            {/* Legal */}
            <h5 className="section-title">Legal Details</h5>

            <div className="form-row two-col">
              <div>
                <Form.Label>PAN</Form.Label>
                <Form.Control onChange={(e) => setPanNumber(e.target.value)} required />
              </div>

              <div>
                <Form.Label>GST</Form.Label>
                <Form.Control onChange={(e) => setGstNumber(e.target.value)} required />
              </div>
            </div>

            <div className="form-row two-col">
              <div>
                <Form.Label>DIN</Form.Label>
                <Form.Control onChange={(e) => setDIN(e.target.value)} />
              </div>

              <div>
                <Form.Label>CIN</Form.Label>
                <Form.Control onChange={(e) => setCIN(e.target.value)} />
              </div>
            </div>

            {/* Address */}
            <h5 className="section-title">Address</h5>

            <div className="form-row">
              <Form.Label>Address</Form.Label>
              <Form.Control as="textarea" rows={2} onChange={(e) => setAddress(e.target.value)} required />
            </div>

            <div className="form-row two-col">
              <div>
                <Form.Label>City</Form.Label>
                <Form.Control onChange={(e) => setCity(e.target.value)} required />
              </div>

              <div>
                <Form.Label>State</Form.Label>
                <Form.Select onChange={(e) => setState(e.target.value)} required>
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
              </div>
            </div>

            <div className="form-row">
              <Form.Label>Zip</Form.Label>
              <Form.Control onChange={(e) => setZip(e.target.value)} required />
            </div>

            {/* Credentials */}
            <h5 className="section-title">Credentials</h5>

            <div className="form-row two-col">
              <div>
                <Form.Label>Email</Form.Label>
                <Form.Control value={email} readOnly />
              </div>

              <div>
                <Form.Label>Phone</Form.Label>
                <Form.Control value={phoneNumber} readOnly />
              </div>
            </div>

            <div className="form-row">
              <Form.Label>Password</Form.Label>
              <PasswordInput
                value={password}
                onChange={setPassword}
                setValid={setIsPasswordValid}
              />
            </div>

            <div className="text-center mt-4">
              <Button className="register-btn" onClick={handleSubmit} disabled={!isPasswordValid}>
                Register
              </Button>
            </div>

          </Form>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Companyregister;
