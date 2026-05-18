import Navbar from '../components/Navbar';
import Footer from '../components/footer';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { useState, useEffect } from 'react';
import ToastNotification from "../components/ToastNotification";
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import PasswordInput from "../components/PasswordInput";
import '../App.css';

function Recruiterregister() {
  const navigate = useNavigate();

  // Recruiter info
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [designation, setDesignation] = useState('');
  const [gender, setGender] = useState('');

  // Company info
  const [companyName, setCompanyName] = useState('');
  const [field, setField] = useState('');
  const [aboutCompany, setAboutCompany] = useState('');

  // Legal
  const [panNumber, setPanNumber] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [DIN, setDIN] = useState('');
  const [CIN, setCIN] = useState('');

  // Address
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');

  // Credentials
  const [password, setPassword] = useState('');
  const [isPasswordValid, setIsPasswordValid] = useState(false);
  // Alert
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifRecruiterRegisterResponse, setIfRecruiterRegisterResponse] = useState(false);

  useEffect(() => {
    setEmail(sessionStorage.getItem('recruiteremail') || '');
    setPhoneNumber(sessionStorage.getItem('recruiterphonenumber') || '');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); // 🚨 IMPORTANT

    // Mandatory field validation
    if (!name || !age || !designation || !gender || !companyName || !field || !address || !city || !state || state === '...' || !zip || !panNumber || !gstNumber || !password) {
      setVariant('warning');
      setAlertMessage('Please fill all the required fields before submitting.');
      setIfRecruiterRegisterResponse(true);
      window.scrollTo(0, 0);
      return;
    }

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/ritehyre/recruiterregister/',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            password,
            recruiteremail: email,
            phone_number: phoneNumber,
            age,
            jobdesignation: designation,
            gender,
            companyname: companyName,
            field,
            address,
            city,
            state,
            zip,
            pan_number: panNumber,
            gst_number: gstNumber,
            director_identification_number: DIN,
            corporate_identification_number: CIN
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setVariant('success');
        setAlertMessage(data.successmsg || 'Registration successful');
        setIfRecruiterRegisterResponse(true);

        // ✅ wait so user can SEE the message
        setTimeout(() => {
          navigate('/recruiterlogin');
        }, 2000);
      } else {
        setVariant('danger');
        setAlertMessage(data.errmsg || 'Registration failed');
        setIfRecruiterRegisterResponse(true);
      }
    } catch (err) {
      console.error(err);
      setVariant('danger');
      setAlertMessage('Server error');
      setIfRecruiterRegisterResponse(true);
    }
  };



  return (
    <>
      <Navbar />
      <ToastNotification
        show={ifRecruiterRegisterResponse}
        onClose={() => {
          setIfRecruiterRegisterResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="register-page">
        <div className="register-card">
          <h2 className="register-title">Recruiter & Company Registration</h2>
          []


          <Form>

            {/* Recruiter Details */}
            <h5 className="section-title">Recruiter Details</h5>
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
                  <option>Male</option>
                  <option>Female</option>
                  <option>Others</option>
                </Form.Select>
              </div>
            </div>

            {/* Company Details */}
            <h5 className="section-title">Company Details</h5>
            <div className="form-row two-col">
              <div>
                <Form.Label>Company Name</Form.Label>
                <Form.Control onChange={(e) => setCompanyName(e.target.value)} required />
              </div>
              <div>
                <Form.Label>Field</Form.Label>
                <Form.Control onChange={(e) => setField(e.target.value)} required />
              </div>
            </div>

            <div className="form-row">
              <Form.Label>About Company</Form.Label>
              <Form.Control as="textarea" value={aboutCompany} rows={3} onChange={(e) => setAboutCompany(e.target.value)} />
            </div>

            {/* Legal Details */}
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
              <div className="form-row">
                <Form.Label>Zip</Form.Label>
                <Form.Control onChange={(e) => setZip(e.target.value)} required />
              </div>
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
              <Button className="register-btn" type="button" onClick={handleSubmit} disabled={!isPasswordValid}>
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

export default Recruiterregister;
