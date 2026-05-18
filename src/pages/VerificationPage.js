import Candidatenavbar from "../components/candidatenavbar";
import Footer from "../components/footer";
import { useNavigate } from "react-router-dom";
import "../Candidate.css";

function VerificationPage() {

    const navigate = useNavigate();

    return (

        <>
            <Candidatenavbar />

            <div className="verify-wrapper">

                <div className="verify-card">

                    {/* Back */}
                    <div className="verify-back" onClick={() => navigate(-1)}>
                        ← Back
                    </div>

                    {/* Mobile Icon */}
                    <div className="verify-icon">
                        📱
                    </div>

                    {/* Title */}
                    <h2 className="verify-title">
                        Use your mobile device to verify
                    </h2>

                    <p className="verify-desc">
                        Follow the directions to verify your identity using Digilocker on your mobile device.
                    </p>

                    <p className="verify-app">
                        <strong>The RiteHyre App is required.</strong>
                        <span className="verify-download"> Download the RiteHyre App</span>
                    </p>

                    {/* QR + Directions */}
                    <div className="verify-content">

                        <div className="verify-qr">
                            <img
                                src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=verify"
                                alt="QR"
                            />
                        </div>

                        <div className="verify-steps">

                            <h4>Directions:</h4>

                            <ol>
                                <li>Open the camera app on your phone</li>
                                <li>Scan the QR code to the left</li>
                                <li>Follow the steps on your phone</li>
                            </ol>

                        </div>

                    </div>

                    <p className="verify-learn">
                        Learn more about <span>how members verify their information.</span>
                    </p>

                    <p className="verify-footer">
                        This page will update when your verification is successful.
                    </p>

                </div>

            </div>

            <Footer />

        </>

    )

}

export default VerificationPage;