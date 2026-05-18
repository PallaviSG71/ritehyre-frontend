/**
 * SearchCandidates Page
 * Displays search results for candidates based on keyword search.
 * Used by recruiters to find and view candidate profiles.
 * Shows candidate details including skills, experience, and contact info.
 */
import Recruiternavbar from "../components/recruiternavbar";
import RecruiterMemberNavbar from "../components/recruiterMemberNavbar";
import { useLocation, useNavigate } from "react-router-dom";
import Card from "react-bootstrap/Card";
import { useEffect, useState } from "react";
import Footer from "../components/footer";
import TrackUserHistory from "../components/trackuserhistory";
import { Button } from "react-bootstrap";

function SearchCandidates() {
  const [keyword, setKeyword] = useState(null);
  const [searchResultsData, setSearchResultsData] = useState([]);
  const [ifResults, setIfResults] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const inspectData = () => {
      const searchresultsdata = location.state.data;
      if ("msg" in searchresultsdata) {
        alert(searchresultsdata["msg"]);
        setIfResults(false);
      } else {
        setSearchResultsData(searchresultsdata);
        setIfResults(true);
      }
      setKeyword(location.state.keyword);
    };
    inspectData();
  });

  return (
    <>
      {sessionStorage.getItem('recruiterusertype') === 'member' ? <RecruiterMemberNavbar /> : <Recruiternavbar />}
      <div style={{ marginBottom: "170px" }}>
        <h2 style={{ margin: "25px 0px", textAlign: "center" }}>
          {" "}
          Showing results for '{keyword}'{" "}
        </h2>

        {ifResults === true ? (
          searchResultsData.map((data) => (
            <Card style={{ width: "50rem", margin: "10px 220px" }}>
              <Card.Body>
                <Card.Title>
                  <strong>{data.name}</strong>
                </Card.Title>
                <Card.Subtitle className="mb-2 text-muted">
                  <strong>{data.occupation}</strong>
                </Card.Subtitle>
                <Card.Text>
                  <strong>Age:</strong> {data.age}
                </Card.Text>
                <Card.Text>
                  <strong>Key Skills:</strong> {data.keyskills}
                </Card.Text>
                <Card.Text>
                  <strong>Gender:</strong> {data.gender}
                </Card.Text>
                <Card.Text>
                  <strong>Email:</strong> {data.email}
                </Card.Text>
                <Button
                  variant="light"
                  style={{ padding: "10px", margin: "10px" }}
                  onClick={() => {
                    navigate("/  ", { state: { candidatedata: data } });
                  }}
                >
                  {" "}
                  View Profile
                </Button>
              </Card.Body>
            </Card>
          ))
        ) : (
          <p style={{ textAlign: "center" }}> No results for '{keyword}'.</p>
        )}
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

export default SearchCandidates;
