import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import Dropdown from 'react-bootstrap/Dropdown';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { LuSparkles } from 'react-icons/lu';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRobot, faFileAlt, faChartBar } from "@fortawesome/free-solid-svg-icons";
import '../App.css'
import TrackUserHistory from './trackuserhistory';
import LogoutModal from './LogoutModal';


function Companynavbar() {
  const [search, setSearch] = useState(null);
  const [logoutdetails, setLogoutDetails] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const location = useLocation();

  const navigate = useNavigate();
  const welcomePage = (e) => {
    navigate('/');
  }

  const AddJob = (e) => {
    navigate('/addjobposting');
  }

  const Settings = (e) => {
    navigate('/companysettings');
  }

  const Profile = (e) => {
    navigate('/companyprofile');
  }


  const postedJobs = (e) => {
    navigate('/viewjobpostings');
  }

  const verifyAadhaar = (e) => {
    navigate('/verifyaadhaar');
  }

  const selectFiles = () => {
    navigate("/dragordrop");
  };

  const multiplefilesupload = () => {
    navigate("/draganddropjdfiles");
  };

  const ViewCompanyMembers = () => {
    navigate("/viewcompanymembers");
  };
  const FitReportorCriteriaReport = () => {
    navigate("/fitreportorcriteriareport");
  };
  const TokensPage = () => {
    navigate("/tokens");
  };

  const Logout = (e) => {
    setShowLogoutModal(true);
  }

  const handleConfirmLogout = () => {
    setLogoutDetails(true);
    setShowLogoutModal(false);
    setTimeout(() => {
      welcomePage();
    }, 100);
  }

  const AddMember = (e) => {
    navigate('/addmember');
  }

  const handleClick = async (e) => {
    const data = search;
    e.preventDefault();


    const response = await fetch('http://127.0.0.1:8000/ritehyre/searchcandidates/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
      },
      body: JSON.stringify({ 'skills': data })
    });

    if (response.ok) {
      console.log('Data sent successfully');
      const responseData = await response.json();
      navigate('/searchcandidates', { 'state': { 'data': responseData, 'keyword': data } })


    } else {
      const errorData = await response.json();
      alert("Something happened on our end, how about we try this later?: " + errorData.message || "Something went wrong.");
    }
  }

  return (
    <Navbar expand="lg" className="main-navbar" >
      <Container fluid>
        <Navbar.Brand className="main-navbar" href='/companyhome' style={{ fontSize: '35px', color: 'white' }}>Ritehyre</Navbar.Brand>
        <Navbar.Toggle aria-controls="navbarScroll" />
        <Navbar.Collapse id="navbarScroll">
          <Nav
            className="me-auto my-2 my-lg-0"
            style={{ maxHeight: '100px' }}
            navbarScroll
          >
            <Nav.Link onClick={Profile} style={{ color: 'white' }}>Profile</Nav.Link>
            <NavDropdown title="Menu" id="navbarScrollingDropdown">
              <NavDropdown.Item onClick={AddJob}>
                Post a Job
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={postedJobs}>
                Jobs posted by you
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={verifyAadhaar}>
                Candidate's Existing Offers
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={AddMember}>
                Add a member
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={multiplefilesupload}>
                Upload Multiple Files and Check Fit
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={ViewCompanyMembers}>
                View Members
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <Dropdown drop="end">
                <Dropdown.Toggle as="div" className="dropdown-item d-flex justify-content-between align-items-center" style={{ cursor: 'pointer' }}>
                  <span><FontAwesomeIcon icon={faRobot} /> AI Features</span>
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={selectFiles}> <LuSparkles size={22} className="me-2" />Upload JD (AI)</Dropdown.Item>
                  <Dropdown.Item onClick={FitReportorCriteriaReport}><LuSparkles size={22} className="me-2" />Fit Report or Criteria Report</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </NavDropdown>
            <Nav.Link onClick={Settings} style={{ color: 'white' }}>
              Settings
            </Nav.Link>
            <Nav.Link onClick={TokensPage} style={{ color: "white" }}>
              Tokens
            </Nav.Link>
            <Nav.Link onClick={Logout} style={{ color: 'white' }}>
              Logout
              {logoutdetails === true ? (<TrackUserHistory type={sessionStorage.getItem('type')} id={sessionStorage.getItem('id')} pathname={location.pathname} event='logout' />) : (<p></p>)}
            </Nav.Link>
          </Nav>
          <Form className="d-flex">
            <Form.Control
              type="search"
              placeholder="Search for candidates"
              className="me-2"
              aria-label="Search"
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="outline-success" onClick={handleClick}>Search</Button>
          </Form>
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

export default Companynavbar;
