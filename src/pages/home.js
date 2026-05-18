import Navbar from '../components/Navbar';
import 'bootstrap/dist/css/bootstrap.min.css';
import Carousel from 'react-bootstrap/Carousel';
import { useState, useEffect } from 'react';
import Footer from '../components/footer';
import { useLocation } from 'react-router-dom';

function WelcomePage() {
  const [index, setIndex] = useState(0);
  const handleSelect = (selectedIndex) => {
    setIndex(selectedIndex);
  };
  const location = useLocation();
  // eslint-disable-next-line react-hooks/rules-of-hooks

  useEffect(() => {
    window.scrollTo(0, 0);
  }
    , [location.pathname])

  return (
    <>
      <Navbar />
      <Carousel activeIndex={index} onSelect={handleSelect} className='homepage-carousel'>
        <Carousel.Item>
          <img src='https://picsum.photos/1800/300' alt='First slide' />

          <Carousel.Caption>
            <h3>Smart Job Matching, Powered by AI</h3>
            <p>Upload your resume and let AI find the perfect role for you.</p>
          </Carousel.Caption>
        </Carousel.Item>
        <Carousel.Item>
          <img src='https://picsum.photos/1800/300' alt='Second slide' />
          <Carousel.Caption>
            <h3>AI-Powered Hiring, Made Simple</h3>
            <p>Screen candidates instantly with AI-generated fit reports.</p>
          </Carousel.Caption>
        </Carousel.Item>
        <Carousel.Item>
          <img src='https://picsum.photos/1800/300' alt='Third slide' />
          <Carousel.Caption>
            <h3>Hire Smarter with AI Insights</h3>
            <p>
              Get AI-driven compatibility scores to build the right team.
            </p>
          </Carousel.Caption>
        </Carousel.Item>
      </Carousel>
      <div className='homepage-content'>
        <h1>Welcome to RiteHyre</h1>
        <p>AI-powered hiring that connects the right talent with the right opportunity.</p>
      </div>
      <div className='homepage-example-content'>
      </div>


      <div className='why-ritehyre'>
        <h2>Why RiteHyre?</h2>
        <p>RiteHyre uses AI to bridge the gap between talent and opportunity. Our intelligent matching engine analyzes resumes, evaluates skills, and delivers instant compatibility reports — so you spend less time searching and more time hiring. Whether you're a candidate looking for the perfect role or a recruiter screening hundreds of applicants, RiteHyre's AI-powered tools make the process smarter, faster, and fairer for everyone.</p>
      </div>

      <div style={{ position: 'relative' }}>
        <Footer />
      </div>

    </>
  )
}

export default WelcomePage;
