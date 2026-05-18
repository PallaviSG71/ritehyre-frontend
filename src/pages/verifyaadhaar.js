import Recruiternavbar from "../components/recruiternavbar";
import Companynavbar from "../components/companynavbar";
import SpinnerLoadingScreen from "../components/loadingscreen";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Footer from "../components/footer";
import TrackUserHistory from "../components/trackuserhistory";
import '../App.css';


function VerifyAadhaar() {
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const handleInputChange = (e) => {
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 12);
    const formatted = cleaned.replace(/(\d{4})/g, "$1 ").trim();
    setInputValue(formatted);
  };

  const handleClick = () => {
    setIsLoading(true);
    setMessage("");

    setTimeout(() => {
      setMessage("Verification successful. Please wait...");
      setTimeout(() => navigate("/offerdetails"), 2000);
    }, 3000);
  };

  return (
    <>
      {sessionStorage.type === "recruiter" ? (
        sessionStorage.getItem('recruiterusertype') === 'member' ? (
          <RecruiterMemberNavbar />
        ) : (
          <Recruiternavbar />
        )
      ) : sessionStorage.getItem('companyusertype') === 'member' ? (
        <CompanyMemberNavbar />
      ) : (
        <Companynavbar />
      )}

      {/* PAGE WRAPPER */}
      <div className="register-page">
        <div className="register-card text-center">

          <h2 className="register-title">
            Get Candidate Offer Details
          </h2>

          <Form className="mt-4">
            <Form.Group className="mb-3">
              <Form.Label>
                Enter candidate Aadhaar number
              </Form.Label>

              <Form.Control
                type="text"
                className="small-input"
                placeholder="XXXX XXXX XXXX"
                value={inputValue}
                onChange={handleInputChange}
                maxLength={14}

              />
            </Form.Group>

            <Button
              className="btn-dark-blue btn-verify-wide"
              onClick={handleClick}
              disabled={inputValue.length < 14}
            >
              Verify
            </Button>


            <div className="mt-4">
              {isLoading && <SpinnerLoadingScreen />}
              {message && <p className="mt-2">{message}</p>}
            </div>
          </Form>

        </div>
      </div>

      <Footer />

      <TrackUserHistory
        type={sessionStorage.getItem("type")}
        id={sessionStorage.getItem("id")}
        pathname={location.pathname}
        event="login"
      />
    </>
  );
}

export default VerifyAadhaar;
