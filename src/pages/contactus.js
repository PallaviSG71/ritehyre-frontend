/**
 * ContactUs Page
 * Contact form for users to send messages/inquiries.
 * Collects name, email, and message, then submits to backend.
 * Displays appropriate navbar based on user type.
 */
import Navbar from "../components/Navbar";
import Candidatenavbar from "../components/candidatenavbar";
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import Companynavbar from "../components/companynavbar";
import CompanyMemberNavbar from "../components/CompanyMemberNavbar";
import CenterDivider from "../components/divider";
import Form from "react-bootstrap/Form";
import { useState } from "react";
import Button from "react-bootstrap/Button";
import Footer from "../components/footer";
import { useEffect } from "react";
import TrackUserHistory from "../components/trackuserhistory";
import { useLocation } from "react-router-dom";

function ContactUs() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const location = useLocation();

  function handlenavbar() {
    if (sessionStorage.getItem("type") === "candidate") {
      return <Candidatenavbar />;
    } else if (sessionStorage.getItem("type") === "recruiter") {
      if (sessionStorage.getItem('recruiterusertype') === 'member') {
        return <RecruiterMemberNavbar />;
      }
      return <Recruiternavbar />;
    } else if (sessionStorage.getItem("type") === "company") {
      if (sessionStorage.getItem('companyusertype') === 'member') {
        return <CompanyMemberNavbar />;
      }
      return <Companynavbar />;
    } else {
      return <Navbar />;
    }
  }

  const sendEmail = async (e) => {
    e.preventDefault();

    // Mandatory field validation
    if (!name || !email || !message) {
      alert("Please fill all the fields before submitting.");
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/ritehyre/testmodel/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: message }),
        },
      );

      if (response.ok) {
        alert("Details submitted successfully!");
      } else {
        const errorData = await response.json();
        alert(
          "Error uploading your details: " + errorData.message ||
          "Something went wrong.",
        );
      }
    } catch (error) {
      alert("Error uploading the details. Please try again later.");
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      {handlenavbar()}
      <h1 style={{ textAlign: "center" }}>Contact Us</h1>
      <CenterDivider />
      <div className="contactusform">
        <Form onSubmit={sendEmail}>
          <Form.Control
            type="text"
            placeholder="Name"
            onChange={(e) => setName(e.target.value)}
            required
          />
          <br />
          <Form.Control
            type="email"
            placeholder="Email address"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <br />
          <Form.Control
            type="text"
            placeholder="Write your message here..."
            onChange={(e) => setMessage(e.target.value)}
            required
          />{" "}
          <br />
          <Button type="submit">Send Email</Button>
        </Form>
      </div>
      <div className="contactuspic">
        <img src="https://picsum.photos/450" alt="randompicforcontactuspage" />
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

export default ContactUs;
