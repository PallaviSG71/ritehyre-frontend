// ##Not in use##

import Candidatenavbar from "../components/candidatenavbar";
import { useLocation } from "react-router-dom";
import Card from 'react-bootstrap/Card';
import { useEffect, useState } from 'react';
import CenterDivider from "../components/divider";
import { Button } from "react-bootstrap";
import Footer from '../components/footer';

function SearchJobs() {

  const [keyword, setKeyword] = useState('');
  const [data, setData] = useState([]);
  const [ifsearchresultsdata, setIfSearchResultsData] = useState(false);

  const navigate = useLocation();


  async function jobApply(rname, cname, jbtitle, remail, e) {
    e.preventDefault();
    const phonenumber = sessionStorage.getItem('candidatephonenumber');
    var reply = window.confirm("By clicking 'Yes', you are agreeing to send your resume");

    if (reply === false) {
      var finalreply = window.confirm("Are you sure? You cannot apply to the job without sharing the resume.");
    }

    if (finalreply === true || reply === true) {
      const response = await fetch('https://127.0.0.1:8000/ritehyre/applytojob/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Token ' + sessionStorage.getItem('authtoken')
        },
        body: JSON.stringify({ 'phonenumber': phonenumber, 'recruitername': rname, 'companyname': cname, 'jobtitle': jbtitle, 'recruiteremail': remail })
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log(responseData);


      } else {
        const errorData = await response.json();
        alert("Something happened on our end, how about we try this later?: " + errorData.message || "Something went wrong.");
      }
    }

  }

  useEffect(() => {
    async function inspectData() {
      const searchresultsdata = navigate.state.data;
      if ('errmsg' in searchresultsdata) {
        alert(searchresultsdata['msg']);
        setIfSearchResultsData(false);
      }
      else {
        setKeyword(navigate.state.keyword);
        setData(searchresultsdata);
        setIfSearchResultsData(true);
      }

    }


    inspectData();
  })


  return (
    <>
      <Candidatenavbar />
      <h2 style={{ margin: '25px 0px', textAlign: 'center' }} > Showing results for '{keyword}' </h2>
      <div className="multipleform">
        {ifsearchresultsdata ? (data.map((x) => (


          <Card style={{ width: '50rem', margin: '10px 220px' }}>
            <Card.Body>
              <Card.Title><strong>{x.jobtitle}</strong></Card.Title>
              <Card.Subtitle className="mb-2 text-muted"><strong>{x.companyname}</strong></Card.Subtitle>
              <Card.Subtitle className="mb-2 text-muted">Salary: {x.salary}</Card.Subtitle>
              <Card.Subtitle className="mb-2 text-muted">Timings: {x.timings}</Card.Subtitle>
              <Card.Subtitle className="mb-2 text-muted">Apply by: {x.applyby}</Card.Subtitle>
              <Card.Subtitle className="mb-2 text-muted">Location: {x.joblocation}</Card.Subtitle>
              <Card.Subtitle className="mb-2 text-muted">Experience required: {x.experience}</Card.Subtitle>
              <Card.Subtitle className="mb-2 text-muted">Job Type: {x.jobtype}</Card.Subtitle><br />
              <Card.Text>
                <strong>Qualification:</strong> {x.jobqualification}
              </Card.Text>
              <Card.Text>
                <strong>Key Skills:</strong> {x.keyskills}
              </Card.Text>
              <br />
              <Card.Text>
                <strong>Requirements:</strong> {x.jobrequirements}
              </Card.Text>
              <br />
              <Card.Text>
                <strong>Description:</strong> {x.jobdescription}
              </Card.Text>
              <br />
              <Card.Text>
                <strong>Category:</strong> {x.jobcategory}
              </Card.Text>
              <br />
              <Card.Text>
                <strong>About the Company:</strong> {x.aboutcompany}
              </Card.Text>
              <br />
              <Card.Text>
                <strong>Website:</strong> {x.companywebsite}
              </Card.Text>
              <br />
              <Card.Text>
                <strong>Email:</strong> {x.companyemail}
              </Card.Text>
              <CenterDivider />

              <Card.Text>
                <strong>This job was posted by:</strong>  {x.posted_by}, {x.recruiterjobdesignation} at {x.recruitercompanyname}
              </Card.Text>

              <Card.Text>
                <strong>Contact the recruiter:</strong> {x.recruiteremail}
              </Card.Text>
              <Button onClick={() => jobApply(x.recruitername, x.companyname, x.jobtitle, x.recruiteremail)}>Apply</Button>
            </Card.Body>
          </Card>
        ))) : (<h3>The job you're looking for doesn't exist in our database.</h3>)}

      </div>
      <Footer />
    </>
  )
}

export default SearchJobs;
