// ##not in use##
import Recruiternavbar from "../components/recruiternavbar";
import Companynavbar from "../components/companynavbar";
import { useLocation } from "react-router-dom";
import Footer from "../components/footer";
import Candidatenavbar from "../components/candidatenavbar";
import TrackUserHistory from "../components/trackuserhistory";
import { useEffect, useState } from "react";
import { Card, Alert } from "react-bootstrap";



function ViewProfile() {
  const [alertMessage, setAlertMessage] = useState('');
  const [variant, setVariant] = useState('');
  const [ifdata, setIfData] = useState(false);
  const [data, setData] = useState({});
  const location = useLocation();
  const candidateData = location.state.candidatedata;

  useEffect(() => {
    async function fetchData() {

      try {

        const response = await fetch('http://127.0.0.1:8000/ritehyre/viewcandidateprofile/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
          },
          body: JSON.stringify({ "candidatedata": candidateData })
        })
        var responseData = await response.json();
        window.scrollTo(0, 0);
        if ('errmsg' in responseData) {
          setAlertMessage(responseData.errmsg);
          setVariant('danger');
        }
        else if ('alertmsg' in responseData) {
          setAlertMessage(responseData.alertmsg);
          setVariant('warning');
        }
        else if ('successmsg' in responseData) {
          setIfData(true);
          setData(responseData.data);
        }
      } catch (error) {
        console.log(error);
      }
    }
    fetchData()

  }, [candidateData]);

  return (
    <>
      {(() => {
        const type = sessionStorage.getItem('type') || sessionStorage.getItem('role');
        if (type === 'candidate') return <Candidatenavbar />;
        if (type === 'recruiter') return <Recruiternavbar />;
        return <Companynavbar />;
      })()}

      <Alert variant={variant}>{alertMessage}</Alert>

      {ifdata ? (
        <div style={{ margin: '10px', padding: '10px' }}>
          <Card style={{ width: '50rem', margin: '20px 0px', padding: '25px' }}>
            <Card.Title>{data.name}</Card.Title>
            <Card.Subtitle>{data.occupation}</Card.Subtitle>
            <Card.Body>{data.email}</Card.Body>
            <Card.Body>{data.age}</Card.Body>
            <Card.Body>{data.gender}</Card.Body>
          </Card>
        </div>
      ) : (
        <p></p>
      )}
      <Footer />
      <TrackUserHistory type={sessionStorage.getItem('type') || sessionStorage.getItem('role')} id={sessionStorage.getItem('id')} pathname={location.pathname} event='login' />
    </>
  )
}

export default ViewProfile;
