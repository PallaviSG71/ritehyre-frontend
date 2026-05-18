import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import Button from 'react-bootstrap/Button';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import { useState } from 'react';

function BrandExample() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleCandidateLogin = () => {
    navigate('/login');
    setExpanded(false);
  }

  const handleRecruiterLogin = () => {
    navigate('/recruiterlogin');
    setExpanded(false);
  }

  const handleCompanyLogin = () => {
    navigate('/companylogin');
    setExpanded(false);
  }

  return (
    <>
      <Navbar 
        data-bs-theme="dark" 
        expand="lg" 
        expanded={expanded} 
        className="main-navbar"
        sticky="top"
      >
        <Container>
          <Navbar.Brand style={{ fontSize: '50px', color: 'white' }} href='/'>Ritehyre</Navbar.Brand>
          <Navbar.Toggle 
            aria-controls="basic-navbar-nav" 
            onClick={() => setExpanded(expanded ? false : true)} 
          />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto flex-column flex-lg-row align-items-lg-center">
              <Button 
                className="navbar-button mb-2 mb-lg-0 me-lg-2" 
                variant='outline-light' 
                onClick={handleCandidateLogin}
              >
                For Candidates
              </Button>
              <Button 
                className="navbar-button mb-2 mb-lg-0 me-lg-2" 
                variant='outline-light' 
                onClick={handleRecruiterLogin}
              >
                For Recruiters
              </Button>
              <Button 
                className="navbar-button mb-2 mb-lg-0" 
                variant='outline-light' 
                onClick={handleCompanyLogin}
              >
                For Companies
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <br />
    </>
  );
}

export default BrandExample;
