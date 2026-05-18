import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExclamationTriangle, faQuestionCircle } from '@fortawesome/free-solid-svg-icons';
import './ConfirmationModal.css';

/**
 * A reusable, centered confirmation modal with a premium look.
 * @param {boolean} show - Whether to show the modal.
 * @param {function} onHide - Callback when the modal is closed without confirmation.
 * @param {function} onConfirm - Callback when the user confirms the action.
 * @param {string} title - The title of the modal.
 * @param {string} message - The message body.
 * @param {string} confirmText - Text for the confirm button.
 * @param {string} cancelText - Text for the cancel button.
 * @param {string} variant - 'warning' or 'danger' or 'primary' (default).
 */
const ConfirmationModal = ({ 
  show, 
  onHide, 
  onConfirm, 
  title = "Are you sure?", 
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "primary"
}) => {
  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      centered 
      className="custom-confirmation-modal"
      backdrop="static"
    >
      <Modal.Body className="text-center p-4">
        <div className={`modal-icon-wrapper mb-3 ${variant}`}>
          <FontAwesomeIcon icon={variant === 'danger' ? faExclamationTriangle : faQuestionCircle} size="3x" />
        </div>
        <h3 className="modal-title-custom mb-2">{title}</h3>
        <p className="modal-message-custom mb-4">{message}</p>
        
        <div className="modal-footer-custom d-flex justify-content-center gap-3">
          <Button 
            variant="outline-secondary" 
            onClick={onHide} 
            className="modal-btn-cancel"
          >
            {cancelText}
          </Button>
          <Button 
            variant={variant === 'danger' ? 'danger' : 'primary'} 
            onClick={onConfirm}
            className={`modal-btn-confirm ${variant}`}
          >
            {confirmText}
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ConfirmationModal;
