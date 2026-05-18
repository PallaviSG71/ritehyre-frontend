import Navbar from '../components/Navbar';
import 'bootstrap/dist/css/bootstrap.min.css';
import Footer from '../components/footer';

function NoPage() {
  return (
    <>
      <Navbar />
      <h1> Error 404 : Not found</h1>
      <p>The page you are looking for doesn't exist. Try a different page instead.</p>
      <Footer />
    </>
  )
}

export default NoPage;
