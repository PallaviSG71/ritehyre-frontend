import Navbar from '../components/Navbar';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Footer from '../components/footer';
import Alert from 'react-bootstrap/Alert';
import TrackUserHistory from '../components/trackuserhistory';
import ToastNotification from "../components/ToastNotification";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import './Loginform.css'; // Reuse same responsive CSS

function CompanyLoginform() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const navigate = useNavigate();
  const [ifCompanyLoginResponse, setIfCompanyLoginResponse] = useState(false);
  const location = useLocation();

  window.scrollTo(0, 0);

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

  // =================== COMPANY LOGIN ===================
  const login = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      setAlertMessage('Username and password are required.');
      setVariant('warning');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/companylogin/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: username, password }),
      });

      const data = await response.json();

      if (response.ok && data.successmsg) {
        // Save session data correctly from backend response
        sessionStorage.setItem('id', data.user_id);
        sessionStorage.setItem('type', 'company');

        // Handle member or admin role for navigation
        if (data.role === 'member') {
          sessionStorage.setItem('role', 'member');
          sessionStorage.setItem('companyusertype', 'member');
        } else {
          sessionStorage.setItem('role', 'admin');
          sessionStorage.setItem('companyusertype', 'admin');
        }

        sessionStorage.setItem('authtoken', data.authtoken);
        sessionStorage.setItem('name', data.company_name || '');
        sessionStorage.setItem('companyuseremail', data.personal_email || '');
        sessionStorage.setItem('companyemail', data.company_email || '');
        sessionStorage.setItem('companyphonenumber', data.user_id || '');

        setAlertMessage(data.successmsg);
        setVariant('success');
        setIfCompanyLoginResponse(true);

        setTimeout(() => navigate('/companyhome'), 1500);
      } else {
        setAlertMessage(data.alertmsg || data.errmsg || 'Login failed');
        setVariant('danger');
        setIfCompanyLoginResponse(true);
      }
    } catch (err) {
      console.error(err);
      setAlertMessage('Server error. Please try again.');
      setVariant('danger');
    }
  };

  // =================== GOOGLE LOGIN ===================
  const loginwithgoogle = async (credentialResponse) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/loginwithgoogle/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential, role: 'company' }),
      });

      const data = await response.json();

      if (response.ok && data.successmsg) {
        sessionStorage.setItem('id', data.user_details.email);
        sessionStorage.setItem('companyphonenumber', data.user_details.phone_no);
        sessionStorage.setItem('type', 'company');
        sessionStorage.setItem('role', data.user_details.role);
        sessionStorage.setItem('authtoken', data.authtoken);
        sessionStorage.setItem('djangoid', data.user_id);
        sessionStorage.setItem('companyuseremail', data.user_details.email);
        sessionStorage.setItem('name', data.user_details.name);

        setAlertMessage(data.successmsg);
        setVariant('success');
        setIfCompanyLoginResponse(true);

        setTimeout(() => navigate('/companyhome'), 1500);
      } else {
        setAlertMessage(data.alertmsg || data.errmsg || 'Google login failed');
        setVariant('danger');
        setIfCompanyLoginResponse(true);
      }
    } catch (err) {
      console.error(err);
      setAlertMessage('Google login failed. Try again.');
      setVariant('danger');
      setIfCompanyLoginResponse(true);
    }
  };

  return (
    <>
      <Navbar />
      <ToastNotification
        show={ifCompanyLoginResponse}
        onClose={() => {
          setIfCompanyLoginResponse(false);
          setAlertMessage("");
          setVariant("");
        }}
        message={alertMessage}
        variant={variant}
      />



      <div className="login-wrapper">
        <div className="login-card">
          {/* LEFT PANEL */}
          <div className="login-left">
            <h2>Welcome Company</h2>
            <p>Manage your organization, post jobs, and hire the right talent with ease.</p>
            <button className="know-more-btn">Know More</button>
          </div>

          {/* RIGHT PANEL */}
          <div className="login-right">
            <h3>Company Login</h3>

            <Form onSubmit={login}>
              <Form.Label>Email address or Phone Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter email or phone number"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />

              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <Form.Text muted>
                Password must be 8–20 characters, letters & numbers only.
              </Form.Text>

              <Button type="submit" className="login-btn">
                Login
              </Button>
            </Form>

            <p className="register-text">
              New to Ritehyre? <Link to="/companysmsotp">Register</Link>
            </p>

            <div className="divider">or</div>

            <GoogleOAuthProvider clientId="423846719153-g0bqu6rbn047bknmmfs3g9579boljrbf.apps.googleusercontent.com">
              <GoogleLogin
                onSuccess={loginwithgoogle}
                onError={() => {
                  setAlertMessage('Google Login Failed');
                  setVariant('danger');
                  setIfCompanyLoginResponse(true);
                }}
              />
            </GoogleOAuthProvider>
          </div>
        </div>
      </div>

      <Footer />

      <TrackUserHistory
        type={sessionStorage.getItem('type')}
        id={sessionStorage.getItem('id')}
        pathname={location.pathname}
        event="login"
      />
    </>
  );
}

export default CompanyLoginform;
