import { Button, Card, ListGroup } from "react-bootstrap";
import Candidatenavbar from "./candidatenavbar";
import Recruiternavbar from "./recruiternavbar";
import Companynavbar from "./companynavbar";
import { useNavigate } from "react-router-dom";
import "../Candidate.css";


const renderValue = (key, value) => {
  if (!value || (Array.isArray(value) && value.length === 0)) return null;

  const split_key = key.split("_");
  const firstLetter = split_key[0][0].toUpperCase();
  const label = split_key
    .map((word, idx) =>
      idx === 0 ? firstLetter + word.slice(1) : word
    )
    .join(" ");

  if (typeof value === "string" || typeof value === "number") {
    return (
      <Card.Text key={key} className="data-label">
        <strong>{label}:</strong> {value}
      </Card.Text>
    );
  }

  if (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "string" || typeof item === "number"
    )
  ) {
    return (
      <div key={key} className="my-2">
        <Card.Title className="data-title">{label}</Card.Title>
        <ListGroup variant="flush" className="data-list">
          {value.map((item, index) => (
            <ListGroup.Item
              key={index}
              className="data-list-item"
            >
              {item}
            </ListGroup.Item>
          ))}
        </ListGroup>
      </div>
    );
  }

  if (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" && item !== null
    )
  ) {
    return (
      <div key={key} className="my-2">
        <Card.Title className="data-title">{label}</Card.Title>
        {value.map((item, index) => (
          <Card
            key={index}
            className="mb-2 p-3 shadow-sm data-subcard"
          >
            {Object.entries(item).map(([subkey, subvalue]) =>
              renderValue(subkey, subvalue)
            )}
          </Card>
        ))}
      </div>
    );
  }

  if (typeof value === "object" && value !== null) {
    return (
      <div key={key} className="my-2">
        <Card.Title className="data-title">{label}</Card.Title>
        {Object.entries(value).map(([subkey, subvalue]) =>
          renderValue(subkey, subvalue)
        )}
      </div>
    );
  }

  return null;
};


function DataDisplay() {
  const navigate = useNavigate();


  const safeParse = (key) => {
    try {
      return JSON.parse(sessionStorage.getItem(key) || "null");
    } catch {
      return null;
    }
  };

  const type = sessionStorage.getItem("type") || sessionStorage.getItem("role");

  const data =
    type === "candidate"
      ? safeParse("extracted_resume")
      : safeParse("extracted_jd");


  const handleUploadClick = () => {
    navigate("/editincompletedata");
  };

  const goBackToUpload = () => navigate("/dragordrop");

  if (!data) {
    return (
      <p style={{ textAlign: "center", marginTop: "50px" }}>
        No data to display. Please upload a file.
      </p>
    );
  }


  return (
    <>
      {type === "candidate" ? (
        <Candidatenavbar />
      ) : type === "recruiter" ? (
        <Recruiternavbar />
      ) : type === "company" ? (
        <Companynavbar />
      ) : (
        <Candidatenavbar />
      )}

      <div className="candidate-otp-page">
        <div className="candidate-otp-card data-display-card">
          <h2 className="candidate-otp-title">
            Review Your Data
          </h2>

          <p className="candidate-otp-subtitle">
            All extracted information is shown below.
            You can edit incomplete fields if needed.
          </p>

          <Card className="p-3 shadow-sm mb-3">
            <div className="data-container-left">
              {Object.entries(data || {}).map(
                ([key, value]) => renderValue(key, value)
              )}
            </div>
          </Card>

          <div className="d-flex justify-content-start gap-2 mt-3">
            <Button
              className="candidate-otp-btn btn-small"
              onClick={handleUploadClick}
            >
              Upload
            </Button>

            <Button
              className="candidate-otp-next-btn btn-small"
              onClick={goBackToUpload}
            >
              Back
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default DataDisplay;
