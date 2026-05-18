import Candidatenavbar from "./candidatenavbar";
import RecruiterMemberNavbar from "./recruiterMemberNavbar";
import Recruiternavbar from "./recruiternavbar";
import CompanyMemberNavbar from "./CompanyMemberNavbar";
import Companynavbar from "./companynavbar";
import Footer from "./footer";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ToastNotification from "./ToastNotification";
import tokenimage from "../images/tokens-img-4.webp";
import "../Company.css";


function TokensPage() {
    const [showToast, setShowToast] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [variant, setVariant] = useState('');

    return (
        <>
            {sessionStorage.type === 'candidate' ? <Candidatenavbar /> : sessionStorage.type === 'recruiter' && sessionStorage.recruiterusertype === 'member' ? <RecruiterMemberNavbar /> : sessionStorage.type === 'recruiter' && sessionStorage.recruiterusertype === 'admin' ? <Recruiternavbar /> : sessionStorage.type === 'company' && sessionStorage.companyusertype === 'member' ? <CompanyMemberNavbar /> : <Companynavbar />}
            <ToastNotification
                show={showToast}
                onClose={() => setShowToast(false)}
                message={alertMessage}
                variant={variant}
            />

            <div className="tokens-page-wrapper">

                {/* ── Hero Section ── */}
                <div className="tokens-hero">
                    <div className="tokens-hero-text">
                        <span className="tokens-eyebrow">Your Credits</span>
                        <h1 className="tokens-hero-title">Ritehyre Tokens</h1>
                        <p className="tokens-hero-subtitle">
                            Power up your hiring workflow. Use tokens to unlock AI-driven
                            fit reports, criteria analysis, and priority candidate matching.
                        </p>
                    </div>
                    <div className="tokens-hero-img-wrap">
                        <img src={tokenimage} className="tokens-img" alt="Token coins" />
                    </div>
                </div>

                {/* ── Cards Row ── */}
                <div className="tokens-cards-row">

                    {/* Token Balance Card */}
                    <div className="tokens-card tokens-card--balance">
                        <div className="tokens-card-icon">💎</div>
                        <h2 className="tokens-card-title">Token Balance</h2>
                        <p className="tokens-card-desc">Contents go here</p>
                        <div className="tokens-balance-badge">— credits</div>
                    </div>

                    {/* Token Recharge Card */}
                    <div className="tokens-card tokens-card--recharge">
                        <div className="tokens-card-icon">⚡</div>
                        <h2 className="tokens-card-title">Token Recharge</h2>
                        <p className="tokens-card-desc">Contents go here</p>
                        <button className="tokens-recharge-btn">Recharge Now</button>
                    </div>

                </div>

                {/* ── Feature Highlights ── */}
                <div className="tokens-features">
                    <div className="tokens-feature-item">
                        <span className="tokens-feature-icon">📊</span>
                        <p>Fit Reports</p>
                    </div>
                    <div className="tokens-feature-item">
                        <span className="tokens-feature-icon">📋</span>
                        <p>Criteria Reports</p>
                    </div>
                    <div className="tokens-feature-item">
                        <span className="tokens-feature-icon">🤖</span>
                        <p>AI Analysis</p>
                    </div>
                    <div className="tokens-feature-item">
                        <span className="tokens-feature-icon">🎯</span>
                        <p>Smart Matching</p>
                    </div>
                </div>

            </div>

            <Footer />
        </>
    );
}

export default TokensPage;


