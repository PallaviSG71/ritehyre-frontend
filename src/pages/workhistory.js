import Navbar from '../components/Navbar';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Footer from '../components/footer';
import Alert from 'react-bootstrap/Alert';
import Modal from 'react-bootstrap/Modal';
import ToastNotification from "../components/ToastNotification";
import './EducationInfo.css';
import './workhistory.css';

function Workhistory() {
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [workdetails, setWorkDetails] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [ifResponse, setIfResponse] = useState(false);

  const [formSets, setFormSets] = useState([{
    id: uuidv4(),
    nameofthecompany: '',
    jobdesignation: '',
    workduration: '',
    keyskills: '',
    description: ''
  }]);

  const [certificates, setCertificates] = useState([{
    id: uuidv4(),
    nameoftheinstitution: '',
    coursename: '',
    coursecertificationlink: ''
  }]);

  const [personalprojects, setPersonalProjects] = useState('');
  const [fresherornot, setFresherOrNot] = useState('');
  const [linkedinurl, setLinkedInURL] = useState('');
  const [socialmediaurl, setSocialMediaURL] = useState('');
  const [ifcertificate, setIfCertificate] = useState('');

  const navigate = useNavigate();

  // ======== WORK EXPERIENCE HANDLERS =========
  const handleAddFieldSet = () => setFormSets([...formSets, { id: uuidv4(), nameofthecompany: '', jobdesignation: '', workduration: '', keyskills: '', description: '' }]);
  const handleRemoveFieldSet = (setId) => {
    if (formSets.length === 1) {
      setModalMessage("At least one work experience is required.");
      setShowModal(true);
      return;
    }
    setFormSets(formSets.filter(set => set.id !== setId));
  };
  const handleInputChange = (setId, fieldName, value) => setFormSets(formSets.map(set => set.id === setId ? { ...set, [fieldName]: value } : set));

  // ======== CERTIFICATE HANDLERS =========
  const handleAddFieldSetCertificate = () => setCertificates([...certificates, { id: uuidv4(), nameoftheinstitution: '', coursename: '', coursecertificationlink: '' }]);
  const handleRemoveFieldSetCertificate = (setId) => {
    if (certificates.length === 1) {
      setModalMessage("At least one certificate is required.");
      setShowModal(true);
      return;
    }
    setCertificates(certificates.filter(set => set.id !== setId));
  };
  const handleInputChangeCertificate = (setId, fieldName, value) => setCertificates(certificates.map(set => set.id === setId ? { ...set, [fieldName]: value } : set));

  // ======== FORM SUBMISSION =========
  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = {
      personal_projects: personalprojects,
      fresher_or_not: fresherornot,
      linkedIn_url: linkedinurl,
      other_social_media_url: socialmediaurl,
      email: sessionStorage.getItem('candidateemail')
    };
    if (fresherornot === 'No') data.workexperience = formSets;
    if (ifcertificate === 'Yes') data.certificates = certificates;

    try {
      const response = await fetch('http://127.0.0.1:8000/ritehyre/workexperienceupload/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
        },
        body: JSON.stringify(data)
      });

      const responseData = await response.json();
      window.scrollTo(0, 0);
      if (response.ok && responseData.successmsg) {
        setAlertMessage(responseData.successmsg);
        setVariant('success');
        setWorkDetails(true);
      } else {
        setAlertMessage(responseData.errmsg || "Something went wrong.");
        setVariant('danger');
      }

    } catch (error) {
      setAlertMessage("Server error. Please try again later.");
      setVariant('danger');
    }
  };

  const handleClick = () => navigate('/login');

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

      <div className='education-form-container'>
        <h1 className='title'>Work History</h1>

        <Form onSubmit={handleSubmit} className="professional-form-card">

          <div className="education-set">
            <h5>Basic Information</h5>
            <Form.Group className="form-group">
              <Form.Label>Are you a fresher?</Form.Label>
              <Row className="radio-row px-3">
                <Form.Check type="radio" label="Yes" name="fresher" value="Yes" onChange={e => setFresherOrNot(e.target.value)} />
                <Form.Check type="radio" label="No" name="fresher" value="No" onChange={e => setFresherOrNot(e.target.value)} />
              </Row>
            </Form.Group>
          </div>

          {fresherornot === 'No' && formSets.map((set, index) => (
            <div key={set.id} className="education-set">
              <h5>Work Experience {index + 1}</h5>
              <Form.Group className="form-group">
                <Form.Label>Name of the Company</Form.Label>
                <Form.Control type="text" placeholder="e.g. Google" value={set.nameofthecompany} onChange={e => handleInputChange(set.id, 'nameofthecompany', e.target.value)} />
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Job Designation</Form.Label>
                <Form.Control type="text" placeholder="e.g. Software Engineer" value={set.jobdesignation} onChange={e => handleInputChange(set.id, 'jobdesignation', e.target.value)} />
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Work Duration</Form.Label>
                <Form.Control type="text" placeholder="e.g. June 2020 - Dec 2022" value={set.workduration} onChange={e => handleInputChange(set.id, 'workduration', e.target.value)} />
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Key Skills</Form.Label>
                <Form.Control type="text" placeholder="e.g. Python, React, AWS" value={set.keyskills} onChange={e => handleInputChange(set.id, 'keyskills', e.target.value)} />
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Description</Form.Label>
                <Form.Control as="textarea" rows={3} placeholder="Briefly describe your role" value={set.description} onChange={e => handleInputChange(set.id, 'description', e.target.value)} />
              </Form.Group>
              <div className="education-buttons">
                <Button variant="outline-danger" onClick={() => handleRemoveFieldSet(set.id)}>Remove Set</Button>
                {index === formSets.length - 1 && <Button className="btn-dark-blue" onClick={handleAddFieldSet}>Add Work History</Button>}
              </div>
            </div>
          ))}

          <div className="education-set">
            <h5>Additional Professional Details</h5>
            <Form.Group className="form-group">
              <Form.Label>Personal Projects</Form.Label>
              <Form.Control as="textarea" rows={2} placeholder="Describe significant projects" onChange={e => setPersonalProjects(e.target.value)} />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>LinkedIn URL</Form.Label>
              <Form.Control type="text" placeholder="https://linkedin.com/in/profile" onChange={e => setLinkedInURL(e.target.value)} />
            </Form.Group>
            <Form.Group className="form-group">
              <Form.Label>Portfolio/Social Media URL</Form.Label>
              <Form.Control type="text" placeholder="http://github.com/profile" onChange={e => setSocialMediaURL(e.target.value)} />
            </Form.Group>
          </div>

          <div className="education-set">
            <h5>Certificates Information</h5>
            <Form.Group className="form-group">
              <Form.Label>Do you have any professional certificates?</Form.Label>
              <Row className="radio-row px-3">
                <Form.Check type="radio" label="Yes" name="certificate" value="Yes" onChange={e => setIfCertificate(e.target.value)} />
                <Form.Check type="radio" label="No" name="certificate" value="No" onChange={e => setIfCertificate(e.target.value)} />
              </Row>
            </Form.Group>
          </div>

          {ifcertificate === 'Yes' && certificates.map((set, index) => (
            <div key={set.id} className="education-set">
              <h5>Certificate {index + 1}</h5>
              <Form.Group className="form-group">
                <Form.Label>Name of the Institution</Form.Label>
                <Form.Control type="text" placeholder="e.g. Microsoft" value={set.nameoftheinstitution} onChange={e => handleInputChangeCertificate(set.id, 'nameoftheinstitution', e.target.value)} />
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Course Name</Form.Label>
                <Form.Control type="text" placeholder="e.g. Azure Fundamentals" value={set.coursename} onChange={e => handleInputChangeCertificate(set.id, 'coursename', e.target.value)} />
              </Form.Group>
              <Form.Group className="form-group">
                <Form.Label>Certification Link (Optional)</Form.Label>
                <Form.Control type="text" placeholder="Verification URL" value={set.coursecertificationlink} onChange={e => handleInputChangeCertificate(set.id, 'coursecertificationlink', e.target.value)} />
              </Form.Group>
              <div className="education-buttons">
                <Button variant="outline-danger" onClick={() => handleRemoveFieldSetCertificate(set.id)}>Remove Set</Button>
                {index === certificates.length - 1 && <Button className="btn-dark-blue" onClick={handleAddFieldSetCertificate}> Add Certificate</Button>}
              </div>
            </div>
          ))}

          <div className="form-actions border-top pt-5 mt-5">
            <Button variant="primary" size="lg" className="px-5 shadow-sm" type="submit">Save </Button>
            <Button variant="outline-secondary" size="lg" className="px-5 ms-3" onClick={handleClick} disabled={!workdetails}>Login</Button>
          </div>

        </Form>
      </div>

      <Footer />

      <Modal show={showModal} onHide={() => setShowModal(false)} centered className="professional-modal">
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Notification</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center py-4">
          <p className="fs-5">{modalMessage}</p>
        </Modal.Body>
        <Modal.Footer className="border-0 justify-content-center pb-4">
          <Button variant="primary" className="btn-dark-blue px-5" onClick={() => setShowModal(false)}>
            Got it
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default Workhistory;
