import './App.css';
import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom';
import WelcomePage from './pages/home';
import NoPage from './pages/NoPage';
import Register from './pages/register';
import LoginOTP from './pages/register_otp';
import Aadhaar from './pages/aadhaar';
import PersonalInfo from './pages/personalInfo';
import EducationInfo from './pages/Educationinfo';
import Workhistory from './pages/workhistory';
import FileUploader from './pages/resumeUpload';
import Homepage from './pages/homepage';
import Loginform from './pages/login';
import UserProfile from './pages/candidateprofile';
import SettingsPage from './pages/settings';
import EmailOTP from './pages/email';
import EmailverifyOTP from './pages/email_otp';
import RecruiterHome from './pages/recr-home';
import Recruiterregister from './pages/recruiterregister';
import RecruiterSettings from './pages/recruitersettings';
import RecruiterProfile from './pages/recruiterprofile';
import RecruiterphnoRegister from './pages/recruiterphno';
import RecruiterVerifyOTP from './pages/recruiterphnootp';
import RecruiterEmailOTP from './pages/recruiteremail';
import RecruiterEmailverifyOTP from './pages/recruiteremailotp';
import RecruiterLoginform from './pages/recruiterlogin';
import AddJobPost from './pages/addjobs.js';
import ViewJobPostings from './pages/viewjobpostings';
import SearchCandidates from './pages/searchCandidates';
import SearchJobs from './pages/searchjobs';
import Companysmsotp from './pages/companysmsotp';
import CompanyVerifyOTP from './pages/companyverifysmsotp';
import CompanyEmailOTP from './pages/companyemailotp';
import CompanyEmailverifyOTP from './pages/companyverifyemailotp';
import CompanyRegister from './pages/Companyregister';
import CompanyLoginform from './pages/companylogin';
import CompanyHome from './pages/companyhomepage';
import CompanyProfile from './pages/companyprofile';
import CompanySettings from './pages/companysettings';
import ViewApplicantsData from './pages/viewJobApplicants';
import VerifyAadhaar from './pages/verifyaadhaar.js';
import ChangePassword from './pages/changepassword.js';
import JobFullDetails from './pages/jobfulldetails';
import AboutUs from './pages/aboutus';
import ContactUs from './pages/contactus';
import TermsandConditions from './pages/tnc';
import PrivacyPolicy from './pages/privacypolicy';
import ViewCompanyDetails from './pages/viewcompanydetails';
import AddaMember from './pages/addamember.js';
import ChangePhoneNumber from './pages/changephonenumber.js';
import ViewProfile from './pages/viewProfile.js';
import DropFiles from './components/dragordrop.js';
import DataDisplay from './components/datadisplay.js';
import CandidateCompatibility from './pages/candidatecompatibility.js';
import EditIncompleteData from './pages/incompletedata.js';
import DragorDropMultipleFiles from "./components/dragordropmultiplefiles.js";
import DropFilesJD from "./components/draganddropjd.js";
import ViewMembers from "./pages/ViewCompanyMembers.js";
import ViewOffers from './pages/viewoffers.js';

import OfferDetails from './pages/offerdetails.js';
import ChangeEmail from "./pages/ChangeEmail.js";
import ViewOffereDetails from "./pages/ViewOffereDetails.js";
import VerificationPage from "./pages/VerificationPage";
import ForgotCredentials from "./components/forgotcredentials";
import AddPhoneNumber from "./pages/addphonenumber.js";
import ResetPassword from "./components/resetPassword.js";
import CandidateApplies from "./pages/CandidateApplies.js";
import FitReportorCriteriaReport from "./components/fitreportorcriteriareport.js";
import DropFilesCriteriaSheet from "./components/dragordropCriteriaSheet.js";
import TokensPage from "./components/tokensPage.js";
import AddWorkDetails from "./pages/AddWorkDetails.js";
import AddEducationDetails from "./pages/AddEducationDetails.js";
import AddCertificateDetails from "./pages/AddCertificateDetails.js";
import AddSkills from "./pages/AddSkills.js";
import ExtractedProfile from "./pages/ExtractedProfile.js";
import CompanyMemberSetting from "./pages/CompanyMemberSetting.js";
import RecruiterMemberSetting from "./pages/RecruiterMemberSetting.js";
import 'bootstrap/dist/css/bootstrap.min.css';



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<NoPage />} />
        <Route index element={<WelcomePage />} />
        <Route path="/home" element={<WelcomePage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/loginotp" element={<LoginOTP />} />
        <Route path="/aadhaar" element={<Aadhaar />} />
        <Route path="/personalinfo" element={<PersonalInfo />} />
        <Route path="/educationinfo" element={<EducationInfo />} />
        <Route path="/workhistory" element={<Workhistory />} />
        <Route path="/resumeupload" element={<FileUploader />} />
        <Route path="/homepage" element={<Homepage />} />
        <Route path="/login" element={<Loginform />} />
        <Route path="/candidateprofile" element={<UserProfile />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/email" element={<EmailOTP />} />
        <Route path="/emailotp" element={<EmailverifyOTP />} />
        <Route path="/recruiterhome" element={<RecruiterHome />} />
        <Route path="/recruiterregister" element={<Recruiterregister />} />
        <Route path="/addjobposting" element={<AddJobPost />} />
        <Route path="/recruitersettings" element={<RecruiterSettings />} />
        <Route path="/recruiterprofile" element={<RecruiterProfile />} />
        <Route path="/recruiterphnoregister" element={<RecruiterphnoRegister />} />
        <Route path="/recruiterverifyphnootp" element={<RecruiterVerifyOTP />} />
        <Route path="/recruiteremailregister" element={<RecruiterEmailOTP />} />
        <Route path="/recruiterverifyemailotp" element={<RecruiterEmailverifyOTP />} />
        <Route path="/recruiterlogin" element={<RecruiterLoginform />} />
        <Route path="/viewjobpostings" element={<ViewJobPostings />} />
        <Route path="/searchcandidates" element={<SearchCandidates />} />
        <Route path="/searchjobs" element={<SearchJobs />} />
        <Route path="/companysmsotp" element={<Companysmsotp />} />
        <Route path="/companyverifysmsotp" element={<CompanyVerifyOTP />} />
        <Route path="/companyemailotp" element={<CompanyEmailOTP />} />
        <Route path="/companyverifyemailotp" element={<CompanyEmailverifyOTP />} />
        <Route path="/companyregister" element={<CompanyRegister />} />
        <Route path="/companylogin" element={<CompanyLoginform />} />
        <Route path="/companyhome" element={<CompanyHome />} />
        <Route path="/companyprofile" element={<CompanyProfile />} />
        <Route path="/companysettings" element={<CompanySettings />} />
        <Route path="/viewapplicantsdata" element={<ViewApplicantsData />} />
        <Route path="/offerdetails" element={<OfferDetails />} />
        <Route path="/verifyaadhaar" element={<VerifyAadhaar />} />
        <Route path="/changepassword" element={<ChangePassword />} />
        <Route path="/jobfulldetails/:jobId" element={<JobFullDetails />} />
        <Route path="/jobfulldetails" element={<JobFullDetails />} />
        <Route path="/aboutus" element={<AboutUs />} />
        <Route path="/contactus" element={<ContactUs />} />
        <Route path="/tnc" element={<TermsandConditions />} />
        <Route path="/privacypolicy" element={<PrivacyPolicy />} />
        <Route path="/viewcompanydetails/:id" element={<ViewCompanyDetails />} />
        <Route path="/addamember" element={<AddaMember />} />
        <Route path="/changephonenumber" element={<ChangePhoneNumber />} />
        <Route path="/viewcandidateprofile" element={<ViewProfile />} />
        <Route path="/dragordrop" element={<DropFiles />} />
        <Route path="/datadisplay" element={<DataDisplay />} />
        <Route path="/ChangeEmail" element={<ChangeEmail />} />
        <Route path="/candidatecompatibility" element={<CandidateCompatibility />} />
        <Route path="/editincompletedata" element={<EditIncompleteData />} />
        <Route path="/draganddropmultiplefiles" element={<DragorDropMultipleFiles />} />
        <Route path="/draganddropjdfiles" element={<DropFilesJD />} />
        <Route path="/viewoffers" element={<ViewOffers />} />
        <Route path="/viewcompanymembers" element={<ViewMembers />} />
        <Route path="/addmember" element={<AddaMember />} />
        <Route path="/viewjobapplicants" element={<ViewApplicantsData />} />
        <Route path="/viewoffereedetails" element={<ViewOffereDetails />} />
        <Route path="/verify-badge" element={<VerificationPage />} />
        <Route path="/forgotcredentials" element={<ForgotCredentials />} />
        <Route path="/addphonenumber" element={<AddPhoneNumber />} />
        <Route path="/resetpassword" element={<ResetPassword />} />
        {/* <Route path="/candidateApplies" element={<CandidateApplies />} /> */}
        <Route path="/appliedjobs" element={<CandidateApplies />} />
        <Route path="/fitreportorcriteriareport" element={<FitReportorCriteriaReport />} />
        <Route path="/draganddropcriteriasheet" element={<DropFilesCriteriaSheet />} />
        <Route path="/tokens" element={<TokensPage />} />
        <Route path="/addworkdetails" element={<AddWorkDetails />} />
        <Route path="/addeducationdetails" element={<AddEducationDetails />} />
        <Route path="/addcertificatedetails" element={<AddCertificateDetails />} />
        <Route path="/addskills" element={<AddSkills />} />
        <Route path="/retrieveresume" element={<ExtractedProfile />} />
        <Route path="/companymembersettings" element={<CompanyMemberSetting />} />
        <Route path="/recruitermembersettings" element={<RecruiterMemberSetting />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
