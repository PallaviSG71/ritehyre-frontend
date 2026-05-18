import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { FiLogOut } from 'react-icons/fi';
import './LogoutModal.css';

const LogoutModal = ({ show, onHide, onConfirm }) => {
  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      className="custom-logout-modal"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Body className="logout-modal-content text-center">
        <div className="logout-icon-wrapper">
          <FiLogOut className="logout-icon" />
        </div>
        
        <h4 className="logout-title">Confirm Logout</h4>
        <p className="logout-description">
          Are you sure you want to end your session? You will need to log in again to access your dashboard.
        </p>

        <div className="logout-actions">
          <Button
            className="btn-logout-confirm"
            onClick={onConfirm}
          >
            Yes, Log Out
          </Button>
          <Button
            className="btn-logout-cancel"
            onClick={onHide}
          >
            Cancel
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default LogoutModal;
