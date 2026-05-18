import { Link } from "react-router-dom"
import '../App.css'


function Footer() {

  return (
    <footer className="footer">
      <>
        <div className="links-box">
          <Link to='/home' className="links">Home</Link>
          <Link className="links" to='/aboutus'>About us</Link>
          <Link className="links" to='/contactus'>Contact us</Link>
          <Link className="links" to='/tnc'>Terms and conditions</Link>
          <Link className="links" to='/privacypolicy'>Privacy Policy</Link>
          <Link className="links" to='/login'>For Candidates</Link>
          <Link className="links" to='/recruiterlogin'>For Recruiters</Link>
          <Link className="links" to='/companylogin'>For Companies</Link>
        </div>

        <h1>Ritehyre</h1>
        <p>© 2025 Ritehyre. All rights reserved.</p>
      </>

    </footer>
  )
}

export default Footer;
