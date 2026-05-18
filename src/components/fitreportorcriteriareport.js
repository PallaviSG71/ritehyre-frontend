import Recruiternavbar from "./recruiternavbar";
import Companynavbar from "./companynavbar";
import Footer from "./footer";
import { Card, Form, Button } from "react-bootstrap";
import { useState, useEffect, useRef, useCallback } from "react";
import ToastNotification from "./ToastNotification";
import { useNavigate } from "react-router-dom";
import "../Recruiter.css";
import "../Company.css";

function FitReportorCriteriaReport() {
    const navigate = useNavigate();
    const [typeOfReport, setTypeOfReport] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [variant, setVariant] = useState("");
    const [ifJobAppliedResponse, setIfJobAppliedResponse] = useState(false);
    const [ifgetJobDetailsResponse, setIfgetJobDetailsResponse] = useState(false);
    const [jobData, setJobData] = useState(false);
    const [data, setData] = useState([]);
    const [selectedJobIndex, setSelectedJobIndex] = useState(null);

    const jobsCarouselRef = useRef(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [ifOptionSelected, setIfOptionSelected] = useState(false);
    const [ifJobSelected, setIfJobSelected] = useState(false);

    const updateScrollState = useCallback(() => {
        if (jobsCarouselRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = jobsCarouselRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
        }
    }, []);

    const scrollCarousel = (ref, direction) => {
        if (ref.current) {
            const scrollAmount = 250;
            ref.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
            setTimeout(updateScrollState, 350);
        }
    };

    const dictionaryToArrayOfObjects = (dictionary) => {
        return Object.entries(dictionary).map(([key, value]) => ({ key, value }));
    };

    const handleJobCardClick = (job, index) => {
        sessionStorage.setItem("selectedJD", JSON.stringify(job));
        setSelectedJobIndex(index);
    };

    useEffect(() => {
        const getJobDetails = async () => {
            const token = sessionStorage.getItem("authtoken");
            const userId = sessionStorage.getItem("id");
            const userType = sessionStorage.getItem("type"); // Corrected: use 'type' to distinguish recruiter/company

            try {
                const response = await fetch(
                    "http://127.0.0.1:8000/ritehyre/getjobdetails/",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": "Token " + token
                        },
                        body: JSON.stringify({
                            recruiterid: userType === "recruiter" ? userId : undefined,
                            companyid: userType === "company" ? userId : undefined
                        })
                    },
                );
                const ResponseData = await response.json();

                if (ResponseData.errmsg) {
                    setIfgetJobDetailsResponse(true);
                    setAlertMessage(ResponseData.errmsg);
                    setVariant("danger");
                    setJobData(false);
                } else {
                    const jobsList = ResponseData.jobs || [];
                    setData(jobsList);
                    setJobData(jobsList.length > 0);
                }
            } catch (error) { }
        };
        getJobDetails();
    }, []);

    useEffect(() => {
        const el = jobsCarouselRef.current;
        if (!el) return;
        const handleWheel = (e) => {
            if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) {
                e.preventDefault();
                el.scrollLeft += e.deltaY;
            }
            setTimeout(updateScrollState, 50);
        };
        el.addEventListener('wheel', handleWheel, { passive: false });

        const observer = new ResizeObserver(() => {
            updateScrollState();
        });
        observer.observe(el);
        Array.from(el.children).forEach(child => observer.observe(child));
        updateScrollState();
        const timer = setTimeout(updateScrollState, 200);

        return () => {
            el.removeEventListener('wheel', handleWheel);
            observer.disconnect();
            clearTimeout(timer);
        };
    }, [data, typeOfReport, updateScrollState]);

    return (
        <>
            {sessionStorage.getItem("type") === "recruiter" ? (
                <Recruiternavbar />
            ) : (
                <Companynavbar />
            )}
            <ToastNotification
                show={ifJobAppliedResponse || ifgetJobDetailsResponse}
                message={alertMessage}
                variant={variant}
                onClose={() => {
                    setIfJobAppliedResponse(false);
                    setIfgetJobDetailsResponse(false);
                    setAlertMessage("");
                    setVariant("");
                }}
            />
            <div className="fitreport-page-container">
                <h1 className="fitreport-main-heading">Get Report</h1>

                <div className="fitreport-form-container">
                    <h3 className="fitreport-subheading">Which report would you like to get?</h3>
                    <div className="fitreport-select-box">
                        <Form.Select aria-label="Default select example" onChange={(e) => { setTypeOfReport(e.target.value); setIfOptionSelected(true); }}>
                            <option>Select Report Type</option>
                            <option value="Fit">Fit Report</option>
                            <option value="Criteria">Criteria Report</option>
                        </Form.Select>
                    </div>
                </div>



                <div className="fitreport-jobs-section">
                    {typeOfReport === "Fit" ? (
                        <div className="fitreport-jobs-card-container">
                            <h3 className="fitreport-jobs-heading">Select a Job for Fit Report</h3>
                            <div className="fitreport-jobs-grid">
                                {jobData === true ? (
                                    data.map((job, index) => (
                                        <Card
                                            className={`fitreport-jobcard ${selectedJobIndex === index ? 'selected' : ''}`}
                                            key={index}
                                            onClick={() => { handleJobCardClick(job, index); setIfJobSelected(true); }}
                                        >
                                            <Card.Title>
                                                <strong>{job.jobdesignation || "Untitled Job"}</strong>
                                            </Card.Title>
                                            <Card.Text>
                                                <strong>Company:</strong> {job.company_name || "Not Specified"}
                                            </Card.Text>
                                            <Card.Text>
                                                <strong>Job ID:</strong>{" "}
                                                <span
                                                    style={{ color: "#0d6efd", textDecoration: "underline", cursor: "pointer" }}
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/jobfulldetails/${job.job_id}`); }}
                                                >
                                                    {job.job_id || "N/A"}
                                                </span>
                                            </Card.Text>
                                        </Card>
                                    ))
                                ) : (
                                    <div className="fitreport-no-jobs">
                                        <p>No jobs found. Post a job first. <a href="/dragordrop">Post Job</a></p>
                                    </div>
                                )}
                            </div>
                        </div>) : null}
                    <div className="fitreport-btn-container">
                        {
                            (ifJobSelected && ifOptionSelected) && typeOfReport === "Fit" && ifJobSelected === true ? (
                                <Button className="fitreport-action-btn" onClick={() => { sessionStorage.setItem("typeOfReport", typeOfReport); navigate('/draganddropmultiplefiles') }}>
                                    Get {typeOfReport} Report
                                </Button>
                            )
                                :
                                (ifJobSelected && ifOptionSelected) && typeOfReport === "Fit" && ifJobSelected === false ? (
                                    <Button className="fitreport-action-btn" disabled>
                                        Get {typeOfReport} Report
                                    </Button>
                                ) :
                                    ifOptionSelected && typeOfReport === "Criteria" ? (
                                        <Button className="fitreport-action-btn" onClick={() => { sessionStorage.setItem("typeOfReport", typeOfReport); navigate('/draganddropcriteriasheet') }}>
                                            Get {typeOfReport} Report
                                        </Button>
                                    ) : (
                                        <Button className="fitreport-action-btn" disabled>
                                            Get Report
                                        </Button>
                                    )}
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}

export default FitReportorCriteriaReport;

