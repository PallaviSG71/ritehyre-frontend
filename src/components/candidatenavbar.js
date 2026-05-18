import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { LuSparkles } from 'react-icons/lu';
import '../App.css';
import TrackUserHistory from './trackuserhistory';
import LogoutModal from './LogoutModal';

function Candidatenavbar() {
  const [logoutdetails, setLogoutDetails] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const welcomePage = () => navigate('/');
  const Profilepage = () => navigate('/candidateprofile');
  const verifyAadhaar = () => navigate('/aadhaar');
  const changepfp = () => navigate('/resumeupload');
  const settings = () => navigate('/settings');
  const selectFiles = () => navigate('/dragordrop');
  const viewoffers = () => navigate('/viewoffers');

  const Logout = () => {
    setShowLogoutModal(true);
  }

  const handleConfirmLogout = () => {
    setLogoutDetails(true);
    setShowLogoutModal(false);
    setTimeout(() => {
      welcomePage();
    }, 100);
  }

  return (
    <Navbar expand="lg" className="main-navbar" sticky="top">
      <Container fluid>
        <Navbar.Brand
          className="main-navbar"
          href='/homepage'
          style={{ fontSize: '35px', color: 'white' }}
        >
          Ritehyre
        </Navbar.Brand>


        <Navbar.Toggle aria-controls="navbarScroll" />

        <Navbar.Collapse id="navbarScroll">
          <Nav
            className="ms-auto my-2 my-lg-0 flex-column flex-lg-row align-items-lg-center"
            navbarScroll
          >
            <Nav.Link onClick={Profilepage} style={{ color: 'white' }}>Profile</Nav.Link>

            <NavDropdown title="Menu" id="navbarScrollingDropdown">
              <NavDropdown.Item onClick={verifyAadhaar}>Verify Aadhaar</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={changepfp}>Upload New Resume</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={viewoffers}>View Offers</NavDropdown.Item>
              <NavDropdown.Divider />
              {/* <NavDropdown.Item onClick={() => navigate('/appliedjobs')}>Applied Jobs</NavDropdown.Item> */}
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={settings}>Settings</NavDropdown.Item>
            </NavDropdown>

            <Nav.Link onClick={selectFiles} className="ai-nav-link">
              <LuSparkles size={22} className="me-2" /> Upload Resume (AI)
            </Nav.Link>
            <Nav.Link onClick={() => navigate('/retrieveresume')} style={{ color: "white" }}>
              View Resume
            </Nav.Link>
            <Nav.Link onClick={() => navigate('/tokens')} style={{ color: "white" }}>
              Tokens
            </Nav.Link>

            <Nav.Link onClick={Logout} style={{ color: 'white' }}>
              Logout
              {logoutdetails && (
                <TrackUserHistory
                  type={sessionStorage.getItem('type') || sessionStorage.getItem('role')}
                  id={sessionStorage.getItem('id')}
                  pathname={location.pathname}
                  event='logout'
                />
              )}
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
      <LogoutModal
        show={showLogoutModal}
        onHide={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </Navbar>
  );
}

export default Candidatenavbar;