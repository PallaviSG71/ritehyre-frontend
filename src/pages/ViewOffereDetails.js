// src/pages/ViewOffereDetails.js
import React, { useEffect, useState } from "react";
import Recruiternavbar from "../components/recruiternavbar";
import Companynavbar from "../components/companynavbar";
import Footer from "../components/footer";
import { Container, Card, Spinner, Alert, Badge } from "react-bootstrap";
import "../Recruiter.css";

function ViewOffereDetails() {
  const jobId = sessionStorage.getItem("jobId");
  const jobDetails = JSON.parse(
    sessionStorage.getItem("job_details") || "{}"
  );

  const [offereeData, setOffereeData] = useState([]);
  const [jobTitle, setJobTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!jobId) {
      setError("Job ID missing. Please select a job again.");
      setLoading(false);
      return;
    }

    setJobTitle(jobDetails.job_title || jobDetails.jobtitle || jobDetails.jobdesignation || "Unknown Position");

    const fetchData = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/ritehyre/getcandidateandofferdetails/",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization:
                "Token " + sessionStorage.getItem("authtoken"),
            },
            body: JSON.stringify({ jobid: jobId }),
          }
        );

        const data = await response.json();

        if (response.ok) {
          setOffereeData(data.details || []);
        } else {
          setError(data.errmsg || "Failed to fetch offeree details.");
        }
      } catch (err) {
        setError("Network error: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [jobId]);

  const getStatusVariant = (status) => {
    if (status === "accepted") return "success";
    if (status === "rejected") return "danger";
    return "warning";
  };

  return (
    <>
      {sessionStorage.type === "recruiter" ? (
        <Recruiternavbar />
      ) : (
        <Companynavbar />
      )}

      <div
        style={{
          backgroundColor: "#f4f6f9",
          minHeight: "100vh",
          padding: "40px 0",
        }}
      >
        <Container>
          <Card
            style={{
              maxWidth: "900px",
              margin: "0 auto",
              borderRadius: "16px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
              backgroundColor: "#ffffff",
              padding: "30px",
            }}
          >
            <h2 style={{ fontWeight: "600", marginBottom: "10px" }}>
              Offeree Details
            </h2>

            <p style={{ color: "#555", marginBottom: "25px" }}>
              Job Title: <strong>{jobTitle}</strong>
            </p>

            {loading && (
              <div style={{ textAlign: "center" }}>
                <Spinner animation="border" />
              </div>
            )}

            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && (
              <>
                {offereeData.length === 0 ? (
                  <Alert variant="info">
                    No candidates have responded to this job offer yet.
                  </Alert>
                ) : (
                  offereeData.map((offeree, idx) => (
                    <Card
                      key={idx}
                      style={{
                        marginBottom: "15px",
                        padding: "15px 20px",
                        borderRadius: "12px",
                        border: "1px solid #e5e5e5",
                        backgroundColor: "#fafafa",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div>
                          <h5 style={{ margin: 0 }}>
                            {offeree.name}
                          </h5>
                          <small style={{ color: "#666" }}>
                            Age: {offeree.age} | Gender: {offeree.gender}
                          </small>
                        </div>

                        <Badge bg={getStatusVariant(offeree.status)}>
                          {offeree.status}
                        </Badge>
                      </div>
                    </Card>
                  ))
                )}
              </>
            )}
          </Card>
        </Container>
      </div>

      <Footer />
    </>
  );
}

export default ViewOffereDetails;