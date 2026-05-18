import { useState } from "react";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import { Form, Button, Card, Spinner, Row, Col } from "react-bootstrap";
import Footer from "../components/footer";
import ToastNotification from "../components/ToastNotification";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faBriefcase, faBuilding, faWallet, faUserClock, faTools, faFlag } from '@fortawesome/free-solid-svg-icons';
import "./OfferDetails.css";

function OfferDetails() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [data, setData] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [variant, setVariant] = useState("");
  const [loading, setLoading] = useState(false);
  const [candidatedata, setCandidatedata] = useState(false);
  const [ifRetrieveOfferDetailsResponse, setIfRetrieveOfferDetailsResponse] = useState(false);

  const checkOffers = async (e) => {
    e.preventDefault();
    if (!name || !email) {
      setAlertMessage("Please provide both candidate name and email.");
      setVariant("danger");
      setIfRetrieveOfferDetailsResponse(true);
      return;
    }

    setLoading(true);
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
            name: name.trim(),
            email: email.trim(),
          }),
        },
      );

      if (response.ok) {
        const responseData = await response.json();
        if (responseData.successmsg) {
          setData(responseData["offers"] || []);
          if (responseData["offers"] && responseData["offers"].length > 0) {
            setCandidatedata(true);
          } else {
            setCandidatedata(false);
            setIfRetrieveOfferDetailsResponse(true);
            setAlertMessage("No offers found for this candidate.");
            setVariant("primary");
          }
        } else if (responseData.alertmsg || responseData.errmsg) {
          setCandidatedata(false);
          setIfRetrieveOfferDetailsResponse(true);
          setAlertMessage(responseData.alertmsg || responseData.errmsg);
          setVariant(responseData.errmsg ? "danger" : "warning");
        }
      }
    } catch (error) {
      console.error("Fetch error:", error);
      setAlertMessage("Connection error. Please try again.");
      setVariant("danger");
      setIfRetrieveOfferDetailsResponse(true);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    if (!status) return "";
    const lower = status.toLowerCase();
    if (lower.includes("accepted")) return "status-accepted";
    if (lower.includes("declined") || lower.includes("rejected")) return "status-declined";
    return "status-pending";
  };

  return (
    <>
      {sessionStorage.type === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? <RecruiterMemberNavbar /> : <Recruiternavbar />
      ) : sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}

      <ToastNotification
        show={ifRetrieveOfferDetailsResponse}
        onClose={() => setIfRetrieveOfferDetailsResponse(false)}
        message={alertMessage}
        variant={variant}
      />

      <div className="offer-details-page">
        <Card className="offer-search-card">
          <div className="text-center mb-4">
            <FontAwesomeIcon icon={faBriefcase} size="3x" style={{ color: '#19183B', marginBottom: '15px' }} />
            <h2 className="offer-details-title">Candidate Offer History</h2>
            <p className="offer-details-subtitle">Verify and track job offers issued to candidates by name and email.</p>
          </div>

          <Form onSubmit={checkOffers}>
            <div className="offer-input-group">
              <label className="offer-label">Legal Name of the Candidate</label>
              <Form.Control
                className="offer-input"
                placeholder="Enter candidate's full name"
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Form.Text className="text-muted small px-1">Ensure exact casing for accurate results.</Form.Text>
            </div>

            <div className="offer-input-group">
              <label className="offer-label">Email Address</label>
              <Form.Control
                className="offer-input"
                placeholder="candidate@example.com"
                type="email"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="offer-submit-btn" disabled={loading}>
              {loading ? <Spinner size="sm" animation="border" /> : "Check Offer Details"}
            </button>
          </Form>
        </Card>

        {candidatedata && (
          <div className="offer-results-container w-100 px-lg-5">
            <div className="offer-results-header">
              <h3>Search Results for "{name}"</h3>
              <span className="ms-auto text-muted small fw-600">{data.length} {data.length === 1 ? 'Record' : 'Records'} Found</span>
            </div>

            <div className="offer-results-grid">
              {data.map((x, index) => (
                <div key={index} className="offer-item-card">
                  <div className="offer-item-header">
                    <h4 className="offer-item-title">{x.title}</h4>
                    <span className={`offer-status-badge ${getStatusClass(x.status)}`}>{x.status || "Unknown"}</span>
                  </div>

                  <div className="offer-item-body">
                    <div className="offer-info-row">
                      <span className="offer-info-label"><FontAwesomeIcon icon={faBuilding} className="me-2" /> Company:</span>
                      <span className="offer-info-value">{x.companyname}</span>
                    </div>
                    <div className="offer-info-row">
                      <span className="offer-info-label"><FontAwesomeIcon icon={faWallet} className="me-2" /> Salary:</span>
                      <span className="offer-info-value">{x.salary}</span>
                    </div>
                    <div className="offer-info-row">
                      <span className="offer-info-label"><FontAwesomeIcon icon={faUserClock} className="me-2" /> Expiry:</span>
                      <span className="offer-info-value">{x.experience}</span>
                    </div>
                    <div className="offer-info-row">
                      <span className="offer-info-label"><FontAwesomeIcon icon={faFlag} className="me-2" /> Type:</span>
                      <span className="offer-info-value">{x.jobtype}</span>
                    </div>
                    <div className="offer-info-row d-block mt-3">
                      <span className="offer-info-label d-block mb-2"><FontAwesomeIcon icon={faTools} className="me-2" /> Key Skills:</span>
                      <p className="offer-info-value small mb-0" style={{ lineHeight: '1.4' }}>{x.keyskills}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!candidatedata && !loading && name && email && (
          <div className="no-results-container">
            <FontAwesomeIcon icon={faSearch} size="2x" className="mb-3 opacity-25" />
            <p className="mb-0">Enter candidate details and click search to view offer records.</p>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default OfferDetails;


