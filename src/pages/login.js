import Navbar from '../components/Navbar';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import './Loginform.css';

function Loginform() {
  const [id, setID] = useState('');
  const [password, setPassword] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);
  const navigate = useNavigate();

  window.scrollTo(0, 0);

  // API base URL for development (http) or production (https)
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

  // ================= CANDIDATE LOGIN =================
  const login = async (e) => {
    e.preventDefault();

    if (!id || !password) {
      setAlertMessage('Username and password are required.');
      setVariant('warning');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/login/`, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, password })
      });

      const responseData = await response.json();

      if (responseData.successmsg) {

        setAlertMessage(responseData.successmsg);
        setVariant('success');


        sessionStorage.setItem('id', id);
        sessionStorage.setItem('role', 'candidate');
        sessionStorage.setItem('type', 'candidate');
        sessionStorage.setItem('authtoken', responseData.authtoken);
        sessionStorage.setItem('djangoid', responseData.user_id);
        sessionStorage.setItem('email', responseData.email || (id.includes('@') ? id : ''));

        setTimeout(() => navigate('/homepage'), 1500);

      } else {
        setAlertMessage(responseData.alertmsg || 'Login failed');
        setVariant('danger');
      }

    } catch (err) {
      console.error(err);
      setAlertMessage('Server error. Try again later.');
      setVariant('danger');
    }
  };

  // ================= GOOGLE LOGIN =================
  const loginwithgoogle = async (credentialResponse) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ritehyre/loginwithgoogle/`, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential, role: 'candidate' })
      });

      const responseData = await response.json();

      if (response.ok && responseData.successmsg) {
        setAlertMessage(responseData.successmsg);
        setVariant('success');
        setIfResponse(true);

        sessionStorage.setItem('id', responseData.user_details.email);
        sessionStorage.setItem('candidatephonenumber', responseData.user_details.phone_no);
        sessionStorage.setItem('role', 'candidate');
        sessionStorage.setItem('type', 'candidate');

        sessionStorage.setItem('authtoken', responseData.authtoken);
        sessionStorage.setItem('djangoid', responseData.user_id);
        sessionStorage.setItem('email', responseData.user_details.email);

        setTimeout(() => navigate('/homepage'), 1500);
      } else {
        setAlertMessage(responseData.alertmsg || responseData.errmsg || 'Google login failed');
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
        show={ifResponse || alertMessage !== ""}
        onClose={() => {
          setIfResponse(false);
          setAlertMessage("");
        }}
        message={variant === "danger" && ifResponse ? "User does not exist. Please register." : alertMessage}
        variant={variant}
      />

      <div className="login-wrapper">
        <div className="login-card">

          {/* LEFT PANEL */}
          <div className="login-left">
            <h2>Welcome to Ritehyre</h2>
            <p>Discover jobs, connect with recruiters, and grow your career with confidence.</p>
            <button className="know-more-btn">Know More</button>
          </div>

          {/* RIGHT PANEL */}
          <div className="login-right">
            <h3>Candidate Login</h3>

            <Form onSubmit={login}>
              <Form.Label>Email address or Phone Number</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter email or phone number"
                value={id}
                onChange={(e) => setID(e.target.value)}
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
                Password must be at least 12 characters.
              </Form.Text>

              <Button type="submit" className="login-btn">Login</Button>
            </Form>

            <p className="register-text">
              New to Ritehyre? <Link to="/register">Register</Link>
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

export default Loginform;
