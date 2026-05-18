import React from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';

/**
 * @param {boolean} show - Controls visibility
 * @param {function} onClose - Callback when closed
 * @param {string} message - The notification message
 * @param {string} variant - success/danger/warning/primary/info
 * @param {number} delay - Auto-hide delay in ms (default: 5000)
 */
function ToastNotification({ show, onClose, message, variant = "primary", delay = 5000 }) {
    const getTitle = () => {
        switch (variant) {
            case "success":
            case "primary":
                return "Success";
            case "danger":
                return "Error";
            case "warning":
                return "Warning";
            case "info":
                return "Info";
            default:
                return "Notification";
        }
    };

    const needsWhiteText = ["success", "danger", "primary"].includes(variant);

    return (
        <ToastContainer className="p-3" style={{ position: 'fixed', top: '80px', right: '20px', zIndex: 9999 }}>
            <Toast
                show={show}
                onClose={onClose}
                delay={delay}
                autohide
                bg={variant}
            >
                <Toast.Header>
                    <strong className="me-auto">{getTitle()}</strong>
                </Toast.Header>
                <Toast.Body className={needsWhiteText ? "text-white" : ""}>
                    {message}
                </Toast.Body>
            </Toast>
        </ToastContainer>
    );
}

export default ToastNotification;
