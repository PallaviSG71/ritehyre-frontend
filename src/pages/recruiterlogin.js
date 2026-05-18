import Navbar from '../components/Navbar';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ToastNotification from "../components/ToastNotification";
import Footer from '../components/footer';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import './Loginform.css';

function RecruiterLoginform() {
  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const login = async (e) => {
    e.preventDefault();

    if (!loginValue || !password) {
      setAlertMessage('Email/Phone and password are required.');
      setVariant('warning');
      return;
    }

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/ritehyre/verifyrecruiterotp/',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: loginValue.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();
      console.log("Backend response:", data);

      if (response.ok && data.successmsg) {

        // Clear old session
        sessionStorage.clear();

        // ✅ Save backend keys correctly
        sessionStorage.setItem('authtoken', data.authtoken);   // token for API calls
        sessionStorage.setItem('id', data.user_id);
        sessionStorage.setItem('type', 'recruiter');

        // Handle member or admin role for navigation
        if (data.role === 'member') {
          sessionStorage.setItem('role', 'member');
          sessionStorage.setItem('recruiterusertype', 'member');
        } else {
          sessionStorage.setItem('role', 'admin');
          sessionStorage.setItem('recruiterusertype', 'admin');
        }

        sessionStorage.setItem('name', data.recruiter_name || data.name || '');
        sessionStorage.setItem('email', data.email || '');
        sessionStorage.setItem('recruiterphonenumber', data.user_id || '');

        setAlertMessage(data.successmsg);
        setVariant('success');
        setIfResponse(true);

        // Redirect to recruiter home after showing message
        setTimeout(() => navigate('/recruiterhome'), 1500);

      } else {
        setAlertMessage(data.alertmsg || data.errmsg || 'Login failed');
        setVariant('danger');
        setIfResponse(true);
      }

    } catch (error) {
      console.error("Login error:", error);
      setAlertMessage('Server error. Please try again.');
      setVariant('danger');
    }
  };

  // =================== GOOGLE LOGIN ===================
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
  const loginwithgoogle = async (credentialResponse) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/loginwithgoogle/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential, role: 'recruiter' }),
      });

      const data = await response.json();

      if (response.ok && data.successmsg) {
        sessionStorage.setItem('id', data.user_details.email);
        sessionStorage.setItem('recruiterphonenumber', data.user_details.phone_no);
        sessionStorage.setItem('type', 'recruiter');
        sessionStorage.setItem('role', data.user_details.role);
        sessionStorage.setItem('authtoken', data.authtoken);
        sessionStorage.setItem('djangoid', data.user_id);
        sessionStorage.setItem('email', data.user_details.email);
        sessionStorage.setItem('name', data.user_details.name);

        setAlertMessage(data.successmsg);
        setVariant('success');
        setIfResponse(true);

        setTimeout(() => navigate('/recruiterhome'), 1500);
      } else {
        setAlertMessage(data.alertmsg || data.errmsg || 'Google login failed');
        setVariant('danger');
        setIfResponse(true);
      }
    } catch (err) {
      console.error(err);
      setAlertMessage('Google login failed. Try again.');
      setVariant('danger');
      setIfResponse(true);
    }
  };

  return (
    <>
      <Navbar />

      <ToastNotification
        show={ifResponse}
        onClose={() => {
          setIfResponse(false);
          setVariant("");
          setAlertMessage("");
        }}
        message={alertMessage}
        variant={variant}
      />

      <div className="login-wrapper">
        <div className="login-card">

          {/* LEFT PANEL */}
          <div className="login-left">
            <h2>Welcome Recruiter</h2>
            <p>
              Hire faster, manage applications, and connect with top talent on Ritehyre.
            </p>
            <button className="know-more-btn">Know More</button>
          </div>

          {/* RIGHT PANEL */}
          <div className="login-right">
            <h3>Recruiter Login</h3>

            <Form onSubmit={login}>
              <Form.Label>Email address or Phone Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter email or phone number"
                value={loginValue}
                onChange={(e) => setLoginValue(e.target.value)}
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

              <Button type="submit" className="login-btn">
                Login
              </Button>
            </Form>

            <p className="register-text">
              New to Ritehyre?{' '}
              <Link to="/recruiterphnoregister">Register</Link>
            </p>

            <div className="divider">or</div>

            <GoogleOAuthProvider clientId="423846719153-g0bqu6rbn047bknmmfs3g9579boljrbf.apps.googleusercontent.com">
              <GoogleLogin
                onSuccess={loginwithgoogle}
                onError={() => {
                  setAlertMessage('Google Login Failed');
                  setVariant('danger');
                  setIfResponse(true);
                }}
              />
            </GoogleOAuthProvider>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default RecruiterLoginform;
