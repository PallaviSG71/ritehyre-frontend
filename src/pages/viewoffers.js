import React, { useState, useEffect } from "react";
import Candidatenavbar from "../components/candidatenavbar";
import { Button, Spinner, Card } from "react-bootstrap";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import Footer from "../components/footer";
import ToastNotification from "../components/ToastNotification";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBuilding, faWallet, faClock, faCalendarDay, faBriefcase, faInfoCircle, faClipboardCheck, faTimesCircle } from "@fortawesome/free-solid-svg-icons";
import "./ViewOffers.css";
import { useLocation } from "react-router-dom";

function ViewOffers() {
  const [open, setOpen] = useState(false);
  const [offersdata, setoffersdata] = useState([]);
  const [ifoffer, setifoffer] = useState(false);
  const [dialoguetitle, setdialoguetitle] = useState("");
  const [dialoguecontenttext, setdialoguecontenttext] = useState("");
  const [variant, setvariant] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [actionType, setActionType] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    async function fetchOfferDetails() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/retrieveofferdetails/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Token " + sessionStorage.getItem("authtoken"),
            },
            body: JSON.stringify({
              id: sessionStorage.getItem("id"),
            }),
          }
        );

        const responseData = await response.json();

        if (response.ok && responseData.successmsg) {
          const updatedOffers = responseData.offers.map((offer) => ({
            ...offer,
            status: offer.status || "pending",
          }));

          setoffersdata(updatedOffers);
          setifoffer(updatedOffers.length > 0);
        } else {
          setvariant("warning");
          setAlertMessage(responseData.alertmsg || responseData.errmsg);
          setShowAlert(true);
        }
      } catch (error) {
        console.error("Fetch error:", error);
      }
    }

    fetchOfferDetails();
  }, []);

  const handleClickToOpen = (type, offer) => {
    setSelectedOffer(offer);
    setActionType(type);

    if (type === "accept") {
      setdialoguetitle("Accept Offer");
      setdialoguecontenttext("By clicking continue, you will formally accept this career opportunity.");
      setvariant("success");
    } else {
      setdialoguetitle("Decline Offer");
      setdialoguecontenttext("Are you sure you want to decline this professional offer? This action is final.");
      setvariant("danger");
    }

    setOpen(true);
  };

  const handleToClose = () => {
    setOpen(false);
    setSelectedOffer(null);
    setActionType("");
  };

  const UpdateOfferDetails = async () => {
    if (!selectedOffer) return;
    setLoading(true);

    const payload = {
      candidateId: sessionStorage.getItem("id"),
      event: actionType,
      offerId: selectedOffer.key,
    };

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/updateofferdetails/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Token " + sessionStorage.getItem("authtoken"),
          },
          body: JSON.stringify(payload),
        }
      );

      const responseData = await response.json();

      if (response.ok) {
        const newStatus = actionType === "accept" ? "accepted" : "rejected";
        setoffersdata((prev) =>
          prev.map((offer) =>
            offer.key === selectedOffer.key ? { ...offer, status: newStatus } : offer
          )
        );

        setvariant("success");
        setAlertMessage(responseData.successmsg || "Response updated successfully.");
        setShowAlert(true);
      }
    } catch (error) {
      console.error("Update error:", error);
      setvariant("danger");
      setAlertMessage("Failed to update status. Please try again.");
      setShowAlert(true);
    } finally {
      setLoading(false);
      handleToClose();
    }
  };

  const getStatusLabel = (status) => {
    const lower = status.toLowerCase();
    if (lower === 'sent') return 'pending';
    if (lower === 'sent') return 'pending';
    return lower;
  };

  const location = useLocation();
  const filter = location.state?.filter || 'total';

  const displayedOffers = filter === 'total' ? offersdata : offersdata.filter(offer => getStatusLabel(offer.status) === filter);

  return (
    <>
      <Candidatenavbar />

      <ToastNotification
        show={showAlert}
        onClose={() => setShowAlert(false)}
        message={alertMessage}
        variant={variant === 'error' ? 'danger' : variant}
      />

      <div className="view-offers-page">
        <div className="view-offers-container">
          <div className="view-offers-header-section">
            <FontAwesomeIcon icon={faBriefcase} size="3x" style={{ color: '#19183B', marginBottom: '20px' }} />
            <h1 className="view-offers-title">Candidate Career Portal</h1>
            <p className="view-offers-subtitle">Review and manage your pending professional job offers and career opportunities.</p>
          </div>

          <div className="view-offers-content">
            {ifoffer && displayedOffers.length > 0 ? (
              <div className="offers-grid">
                {displayedOffers.map((offer) => (
                  <div key={offer.key} className="offer-premium-card">
                    <div className="offer-card-top">
                      <div>
                        <h4 className="offer-main-title">{offer.title}</h4>
                        <span className="offer-company-name">
                          <FontAwesomeIcon icon={faBuilding} className="me-2 text-muted" /> {offer.companyname}
                        </span>
                      </div>
                      <div className="offer-company-logo">
                        <FontAwesomeIcon icon={faBriefcase} />
                      </div>
                    </div>

                    <div className="offer-details-list">
                      <div className="offer-detail-item">
                        <FontAwesomeIcon icon={faWallet} className="offer-detail-icon" />
                        <span className="offer-detail-label">Annual Salary</span>
                        <span className="offer-detail-value">{offer.salary}</span>
                      </div>
                      <div className="offer-detail-item">
                        <FontAwesomeIcon icon={faClipboardCheck} className="offer-detail-icon" />
                        <span className="offer-detail-label">Job Type</span>
                        <span className="offer-detail-value">{offer.jobtype}</span>
                      </div>
                      <div className="offer-detail-item">
                        <FontAwesomeIcon icon={faCalendarDay} className="offer-detail-icon" />
                        <span className="offer-detail-label">Offered On</span>
                        <span className="offer-detail-value">{offer.offered_time?.split(' ')[0] || "N/A"}</span>
                      </div>
                    </div>

                    <div className="offer-status-pills">
                      <span className={`status-badge-pill badge-${getStatusLabel(offer.status)}`}>
                        {getStatusLabel(offer.status)}
                      </span>

                      {(offer.status === "pending" || offer.status === "sent") && (
                        <div className="offer-action-group">
                          <button
                            className="offer-accept-btn"
                            onClick={() => handleClickToOpen("accept", offer)}
                            disabled={loading}
                          >
                            Accept
                          </button>
                          <button
                            className="offer-reject-btn"
                            onClick={() => handleClickToOpen("reject", offer)}
                            disabled={loading}
                          >
                            Decline
                          </button>
                        </div>
                      )}

                      {(offer.status === "accepted" || offer.status === "rejected") && (
                        <span className="text-muted small italic fw-500">
                          Response Submitted
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-offers-empty">
                <FontAwesomeIcon icon={faInfoCircle} size="3x" className="mb-4 opacity-25" />
                <h3 className="text-muted">No Offers Found</h3>
                <p className="text-muted opacity-75">There are currently no offers matching this status.</p>
              </div>
            )}
          </div>
        </div>

        <Dialog
          open={open}
          onClose={handleToClose}
          PaperProps={{
            style: {
              borderRadius: "20px",
              padding: "16px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
            },
          }}
        >
          <DialogTitle style={{ fontWeight: "700", color: "#1e293b", fontSize: "22px" }}>
            {dialoguetitle}
          </DialogTitle>
          <DialogContent>
            <DialogContentText style={{ color: "#64748b", fontSize: "16px" }}>
              {dialoguecontenttext}
            </DialogContentText>
          </DialogContent>
          <DialogActions style={{ padding: "16px 24px" }}>
            <button
              onClick={handleToClose}
              className="px-4 py-2 bg-transparent text-slate-500 border-none outline-none font-semibold hover:text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <Button
              onClick={UpdateOfferDetails}
              variant={actionType === "accept" ? "dark" : "danger"}
              disabled={loading}
              style={{
                borderRadius: "12px",
                padding: "10px 24px",
                fontWeight: "600",
                backgroundColor: actionType === "accept" ? "#19183B" : "#ef4444",
                border: "none"
              }}
            >
              {loading ? <Spinner size="sm" /> : actionType === "accept" ? "Confirm Acceptance" : "Confirm Decline"}
            </Button>
          </DialogActions>
        </Dialog>
      </div>

      <Footer />
    </>
  );
}

export default ViewOffers;