import Navbar from '../components/Navbar';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useState } from 'react';
import Footer from '../components/footer';
import ToastNotification from "../components/ToastNotification";
import Alert from 'react-bootstrap/Alert';
import Modal from 'react-bootstrap/Modal';
import './EducationInfo.css';

function EducationInfo() {
  const navigate = useNavigate();
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifResponse, setIfResponse] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [formSets, setFormSets] = useState([
    { id: uuidv4(), nameofinstitution: '', course: '', overallgrade: '', type: '' },
  ]);

  const handleAddFieldSet = () => {
    setFormSets([...formSets, { id: uuidv4(), nameofinstitution: '', course: '', overallgrade: '', type: '' }]);
  };

  const handleRemoveFieldSet = (setId) => {
    if (formSets.length === 1) {
      setModalMessage("You cannot remove the last field set.");
      setShowModal(true);
      return;
    }
    setFormSets(formSets.filter((set) => set.id !== setId));
  };

  const handleInputChange = (setId, fieldName, value) => {
    setFormSets(formSets.map(set => set.id === setId ? { ...set, [fieldName]: value } : set));
  };

  const isAnyFieldEmpty = (formset) => !formset.every(form => Object.values(form).every(value => value));

  const handleSubmit = async () => {
    if (formSets.length === 0 || isAnyFieldEmpty(formSets)) {
      setModalMessage("Please fill all fields before submitting.");
      setShowModal(true);
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/ritehyre/educationinfoupload/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
        },
        body: JSON.stringify({
          data: formSets,
          djangouserid: sessionStorage.getItem('djangoid'),
          candidateemail: sessionStorage.getItem('candidateemail')
        }),
      });

      const responseData = await response.json();

      window.scrollTo(0, 0);
      if (response.ok) {
        if (responseData.successmsg) {
          setAlertMessage(responseData.successmsg);
          setVariant('success');
        } else if (responseData.errmsg) {
          setAlertMessage(responseData.errmsg);
          setVariant('danger');
        } else {
          setAlertMessage("Please re-do your registration.");
          setVariant('warning');
        }
      } else {
        setAlertMessage("Error uploading the details. Please try again.");
        setVariant('danger');
      }
    } catch (error) {
      setAlertMessage("Error uploading the details. Please try again.");
      setVariant('danger');
    }
  };

  const handleNext = () => navigate('/workhistory');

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
      <div className="education-form-container">
        <h1 className="title">Education History</h1>

        <Form onSubmit={(e) => e.preventDefault()} className="professional-form-card">
          {formSets.map((set, index) => (
            <div key={set.id} className="education-set">
              <h5>Education Information {index + 1}</h5>
              <Form.Group className="form-group">
                <Form.Label>Name of the Institution</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g. Harvard University"
                  value={set.nameofinstitution}
                  onChange={(e) => handleInputChange(set.id, 'nameofinstitution', e.target.value)}
                />
              </Form.Group>

              <Form.Group className="form-group">
                <Form.Label>Course</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g. Computer Science"
                  value={set.course}
                  onChange={(e) => handleInputChange(set.id, 'course', e.target.value)}
                />
              </Form.Group>

              <Form.Group className="form-group">
                <Form.Label>Overall Percentage/SGPA/CGPA</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g. 9.5"
                  value={set.overallgrade}
                  onChange={(e) => handleInputChange(set.id, 'overallgrade', e.target.value)}
                />
              </Form.Group>

              <Form.Group className="form-group">
                <Form.Label>Type (10/12/UG/PG)</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g. UG"
                  value={set.type}
                  onChange={(e) => handleInputChange(set.id, 'type', e.target.value)}
                />
              </Form.Group>

              <div className="education-buttons">
                <Button variant="outline-danger" onClick={() => handleRemoveFieldSet(set.id)}>Remove Set</Button>
                {index === formSets.length - 1 && <Button className="btn-dark-blue" onClick={handleAddFieldSet}>Add More Education</Button>}
              </div>
            </div>
          ))}

          {/* Submit & Next buttons inside the form */}
          <div className="form-actions border-top pt-5 mt-5">
            <Button variant="primary" size="lg" className="px-5 shadow-sm" onClick={handleSubmit}>Save </Button>
            <Button variant="outline-secondary" size="lg" className="px-5 ms-3" onClick={handleNext}>Next</Button>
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

export default EducationInfo;
