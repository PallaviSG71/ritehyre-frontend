import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button, Card, Spinner } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import Recruiternavbar from "./recruiternavbar";
import Companynavbar from "./companynavbar";
import ToastNotification from "./ToastNotification";
import Footer from "./footer";
import { LuFile, LuUpload, LuDownload, LuChevronLeft, LuSparkles, LuCircleCheckBig } from "react-icons/lu";
import * as XLSX from "xlsx-js-style";
import "../Recruiter.css";

/* ─────────────────── Helpers ─────────────────── */
const formatKey = (k) =>
  k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const scoreColor = (pct) => {
  if (pct >= 75) return { bg: "#ecfdf5", text: "#065f46", bar: "#10b981" };
  if (pct >= 50) return { bg: "#fffbeb", text: "#92400e", bar: "#f59e0b" };
  return { bg: "#fef2f2", text: "#991b1b", bar: "#ef4444" };
};

const getCCFR = (raw) => {
  if (!raw) return null;
  if (typeof raw === "number" || typeof raw === "string") return raw;
  if (typeof raw === "object") {
    return raw.score_percentage ?? raw.weighted_analysis ?? JSON.stringify(raw);
  }
  return null;
};

/* ─────────────────── ScoreRing ─────────────────── */
function ScoreRing({ score, size = 64, stroke = 6 }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const d = ((score || 0) / 100) * c, clr = scoreColor(score || 0);
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={clr.bar} strokeWidth={stroke}
          strokeDasharray={`${d} ${c}`} strokeLinecap="round" style={{ transition: 'stroke-dasharray .5s ease' }} />
      </svg>
      <span style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center',
        fontSize: size * 0.24, fontWeight: 800, color: clr.text }}>{score || 0}%</span>
    </div>
  );
}

/* ─────────────────── CandidateReportBody ─────────────────── */
function CandidateReportBody({ report }) {
  const fs = report.fit_score || {};
  const eri = report.experience_relevence_index || {};
  const rs = report.role_score || {};
  const qes = report.qualifications_and_experience_scores || {};
  const dfs = report.domain_fit_score || {};
  const ss = report.soft_score || {};
  const elig = report.candidate_eligibility_reasons || [];
  const ccfr = getCCFR(report["CCFR Score"]);

  const getScore = (v) => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };

  const sections = [
    { title: 'Fit Score', score: getScore(fs.score_percentage), text: fs.fit_score_summary,
      pointers: fs.pointers_that_affect_fit_score, tips: fs.tips_to_improve_fit_score,
      reasons: fs.fit_score_reasons_for_not_100_percent },
    { title: 'Experience Relevance', score: getScore(eri.score_percentage), text: eri.analysis,
      pointers: eri.pointers_that_affect_experience_relevance_index, tips: eri.tips_to_improve_experience_relevance_index },
    { title: 'Role Compatibility', score: getScore(rs.score_percentage), text: rs.analysis,
      pointers: rs.pointers_that_affect_role_score, tips: rs.tips_to_improve_role_score },
    { title: 'Must-Have Skills', score: getScore(qes.proficiency_must_have_score), text: qes.analysis_of_must_have_score,
      pointers: qes.pointers_that_affect_must_have_score, tips: qes.tips_to_improve_must_have_score },
    { title: 'Good-to-Have Skills', score: getScore(qes.proficiency_good_to_have_score), text: qes.analysis_of_good_to_have_score,
      pointers: qes.pointers_that_affect_good_to_have_score, tips: qes.tips_to_improve_good_to_have_score },
    { title: 'Domain Fit', score: getScore(dfs.score_percentage), text: dfs.analysis,
      pointers: dfs.pointers_that_affect_domain_fit_score, tips: dfs.tips_to_improve_domain_fit_score },
    { title: 'Soft Skills', score: getScore(ss.score_percentage), text: ss.analysis,
      pointers: ss.pointers_that_affect_soft_score, tips: ss.tips_to_improve_soft_score },
  ];

  const toList = (v) => {
    if (Array.isArray(v) && v.length > 0) return v;
    if (typeof v === 'string' && v.trim()) return v.split('\n').filter(x => x.trim());
    return [];
  };

  return (
    <div style={{ padding: '28px' }}>
      {/* CCFR Banner */}
      {ccfr != null && (
        <div style={{ textAlign: 'center', marginBottom: 24, padding: '16px 20px', background: 'linear-gradient(135deg,#0e2c5c,#1a3a6c)', borderRadius: 14, color: '#fff' }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, opacity: .7, marginBottom: 4 }}>CCFR Score</div>
          <div style={{ fontSize: 36, fontWeight: 800 }}>{ccfr}%</div>
        </div>
      )}

      {/* Eligibility Tags */}
      {elig.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Eligibility Highlights</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {elig.map((e, i) => <span key={i} style={{ background: '#dcfce7', color: '#15803d', borderRadius: 20, padding: '5px 14px', fontSize: 12, fontWeight: 600 }}>{e}</span>)}
          </div>
        </div>
      )}

      {/* Detailed Analysis Sections */}
      {sections.map((s, i) => {
        const pts = toList(s.pointers);
        const tps = toList(s.tips);
        const rsn = toList(s.reasons);
        const hasData = s.text || pts.length > 0 || tps.length > 0 || rsn.length > 0;
        if (!hasData && s.score === 0) return null;
        const clr = scoreColor(s.score);
        return (
          <div key={i} style={{ marginBottom: 18, padding: '18px 22px', background: '#f8fafc', borderRadius: 12, borderLeft: '4px solid #0e2c5c' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#0e2c5c', textTransform: 'uppercase', letterSpacing: .8 }}>{s.title}</div>
              <span style={{ backgroundColor: clr.bg, color: clr.text, padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{s.score}%</span>
            </div>
            {s.text && <p style={{ color: '#334155', fontSize: 14, lineHeight: 1.7, margin: '0 0 10px' }}>{s.text}</p>}
            {rsn.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#b91c1c', textTransform: 'uppercase', marginBottom: 4 }}>Why not 100%</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {rsn.map((r, j) => <li key={j} style={{ color: '#991b1b', fontSize: 13, marginBottom: 2 }}>{r}</li>)}
                </ul>
              </div>
            )}
            {pts.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#374151', textTransform: 'uppercase', marginBottom: 4 }}>Key Pointers</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {pts.map((p, j) => <li key={j} style={{ color: '#475569', fontSize: 13, marginBottom: 2 }}>{p}</li>)}
                </ul>
              </div>
            )}
            {tps.length > 0 && (
              <div style={{ background: '#fffbeb', borderRadius: 8, padding: '10px 14px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#92400e', textTransform: 'uppercase', marginBottom: 4 }}>💡 Tips to Improve</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {tps.map((t, j) => <li key={j} style={{ color: '#78350f', fontSize: 13, marginBottom: 2 }}>{t}</li>)}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────── Main Component ─────────────────── */
function DragorDropMultipleFiles() {
  const [alertmsg, setAlertmsg] = useState("");
  const [variant, setVariant] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [Report, setReport] = useState(null);
  const [ifCompatibilityData, setIfCompatibilityData] = useState(false);
  const [ifMultipleFileUploadResponse, setIfMultipleFileUploadResponse] = useState(false);
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  const convertintoFile = () => {
    if (sessionStorage.getItem("typeOfReport") === "Fit") {
      return sessionStorage.getItem("selectedJD");
    } else {
      if (!location.state || !location.state.fileDataURL) return null;
      const { fileDataURL, fileName } = location.state;
      const [meta, base64] = fileDataURL.split(",");
      const mime = meta.match(/:(.*?);/)[1];
      const binary = atob(base64);
      const array = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return new File([array], fileName, { type: mime });
    }
  };

  const jdOrCriteriaSheet = convertintoFile();



  const onDrop = useCallback((acceptedFiles) => {
    setSelectedFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: true });

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    setLoading(true);

    const formData = new FormData();
    selectedFiles.forEach(file => formData.append("profiles", file));

    if (jdOrCriteriaSheet) {
      if (typeof jdOrCriteriaSheet === "string") {
        formData.append("selectedJDJSON", jdOrCriteriaSheet);
      } else {
        formData.append("jdOrCriteriaSheetFile", jdOrCriteriaSheet);
      }
    }

    formData.append("id", sessionStorage.getItem("id"));
    formData.append("client_type", sessionStorage.getItem("type"));

    if (sessionStorage.getItem("selectedJD") && sessionStorage.getItem("typeOfReport")) {
      formData.append("typeOfReport", sessionStorage.getItem("typeOfReport"));
    }

    const isCriteriaReport = sessionStorage.getItem("typeOfReport") === "Criteria";
    const endpoint = isCriteriaReport
      ? "http://127.0.0.1:8000/ritehyre/getcriteriareport/"
      : "http://127.0.0.1:8000/ritehyre/uploadmltipleprofiles/";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Authorization: "Token " + sessionStorage.getItem("authtoken") },
        body: formData,
      });

      const data = await response.json();
      if (data.errmsg || data.alertmsg) {
        setVariant("warning");
        setAlertmsg(data.errmsg || data.alertmsg);
        setIfMultipleFileUploadResponse(true);
        setTimeout(() => window.location.reload(), 2000);
      } else {
        setReport(data.reports || {});
        setIfCompatibilityData(true);
      }
    } catch (error) {
      console.error("Upload error:", error);
      setVariant("danger");
      setAlertmsg("Upload failed. Please try again.");
      setIfMultipleFileUploadResponse(true);
    } finally {
      setLoading(false);
    }
  };

  const handleExcelDownload = (filename, fileReport) => {
    const wb = XLSX.utils.book_new();
    const ws = {};
    const headerFill = { fgColor: { rgb: "A6C9EB" } };
    const darkHeaderFill = { fgColor: { rgb: "45B0E1" } };
    const categoryFill = { fgColor: { rgb: "D6E8F6" } };
    const boldFont = { name: "Aptos Narrow", sz: 11, bold: true };
    const boldDisplayFont = { name: "Aptos Display", sz: 12, bold: true };
    const normalDisplayFont = { name: "Aptos Display", sz: 12 };
    const normalFont = { name: "Aptos Narrow", sz: 11 };
    const wrapAlign = { wrapText: true, vertical: "center" };
    const centerWrap = { wrapText: true, vertical: "center", horizontal: "center" };
    const leftWrap = { wrapText: true, vertical: "center", horizontal: "left" };
    const thinBorder = {
      top: { style: "thin", color: { rgb: "999999" } },
      bottom: { style: "thin", color: { rgb: "999999" } },
      left: { style: "thin", color: { rgb: "999999" } },
      right: { style: "thin", color: { rgb: "999999" } },
    };

    let r = 0;
    const setCell = (row, col, val, style) => {
      const cellRef = XLSX.utils.encode_cell({ r: row, c: col });
      ws[cellRef] = { v: val ?? "", t: "s", s: style || {} };
    };
    const setFormula = (row, col, formula, style) => {
      const cellRef = XLSX.utils.encode_cell({ r: row, c: col });
      ws[cellRef] = { f: formula, t: "n", s: style || {} };
    };

    const isFitReport = sessionStorage.getItem("typeOfReport") !== "Criteria";

    if (isFitReport) {
      // ===== FIT / COMPATIBILITY REPORT EXCEL =====
      setCell(r, 0, "Candidate Name", { fill: headerFill, font: boldDisplayFont, alignment: wrapAlign, border: thinBorder });
      setCell(r, 1, filename.replace(/\.[^/.]+$/, ""), { font: boldDisplayFont, alignment: { vertical: "center" }, border: thinBorder });
      r++;

      const fitSkipKeys = ["fit_score", "experience_relevence_index", "role_score", "qualifications_and_experience_scores", "domain_fit_score", "soft_score", "candidate_eligibility_reasons", "CCFR Score"];
      for (const [key, value] of Object.entries(fileReport)) {
        if (fitSkipKeys.includes(key)) continue;
        if (typeof value === "string" || typeof value === "number") {
          setCell(r, 0, formatKey(key), { fill: headerFill, font: normalDisplayFont, alignment: wrapAlign, border: thinBorder });
          setCell(r, 1, String(value), { font: normalFont, alignment: { vertical: "center" }, border: thinBorder });
          r++;
        }
      }

      r = 6;
      const tableHeaderStyle = { fill: headerFill, font: boldFont, alignment: leftWrap, border: thinBorder };
      setCell(r, 0, "Comprehensive Candidate Fit Report (CCFR)", tableHeaderStyle);
      setCell(r, 1, "Explanation", tableHeaderStyle);
      setCell(r, 2, "% age", { ...tableHeaderStyle, alignment: centerWrap });
      setCell(r, 3, "Summary", tableHeaderStyle);
      setCell(r, 4, "Alignment with JD", tableHeaderStyle);
      r++;

      const scoreSections = [
        { label: "Fit Score (FS)", key: "fit_score", explanation: "Match score of the candidate with all the sections of JD (about the role, roles and responsibilities, required experience, must have skills, good to have skills, qualifications)", scoreKey: "score_percentage", summaryKey: "fit_score_summary", tipsKey: "tips_to_improve_fit_score", pointersKey: "pointers_that_affect_fit_score", weightage: 0.15 },
        { label: "Experience Relevance Index (ERI)", key: "experience_relevence_index", explanation: "Match score calculated by comparing the roles and responsibilities in the JD and the candidate's work experience", scoreKey: "score_percentage", summaryKey: "analysis", tipsKey: "tips_to_improve_experience_relevance_index", pointersKey: "pointers_that_affect_experience_relevance_index", weightage: 0.20 },
        { label: "Role Score (RS)", key: "role_score", explanation: "Match score calculated by comparing 'about the role' and 'key responsibilities' section of the JD with candidate's current work responsibilities", scoreKey: "score_percentage", summaryKey: "analysis", tipsKey: "tips_to_improve_role_score", pointersKey: "pointers_that_affect_role_score", weightage: 0.20 },
        { label: "Proficiency Must Have Score (PMHS)", key: "qualifications_and_experience_scores", explanation: "Match score calculated by comparing the must have skills mentioned in the JD with the candidate's skills and experience", scoreKey: "proficiency_must_have_score", summaryKey: "analysis_of_must_have_score", tipsKey: "tips_to_improve_must_have_score", pointersKey: "pointers_that_affect_must_have_score", weightage: 0.20 },
        { label: "Proficiency GoodtoHave Score (PGHS)", key: "qualifications_and_experience_scores", explanation: "Match score calculated by comparing the good to have skills mentioned in the JD with the candidate's skills and experience", scoreKey: "proficiency_good_to_have_score", summaryKey: "analysis_of_good_to_have_score", tipsKey: "tips_to_improve_good_to_have_score", pointersKey: "pointers_that_affect_good_to_have_score", weightage: 0.10 },
        { label: "Domain Fit Score (DFS)", key: "domain_fit_score", explanation: "Match score calculated by comparing domain preferences mentioned in the JD with the candidate's domain experience", scoreKey: "score_percentage", summaryKey: "analysis", tipsKey: "tips_to_improve_domain_fit_score", pointersKey: "pointers_that_affect_domain_fit_score", weightage: 0.10 },
        { label: "Soft Score (SS)", key: "soft_score", explanation: "Match score calculated by comparing any soft skills mentioned in the JD with candidate's soft skills", scoreKey: "score_percentage", summaryKey: "analysis", tipsKey: "tips_to_improve_soft_score", pointersKey: "pointers_that_affect_soft_score", weightage: 0.05 }
      ];

      const scoreValues = [];
      scoreSections.forEach(section => {
        const data = fileReport[section.key] || {};
        const score = data[section.scoreKey] ?? "";
        const summary = data[section.summaryKey] || "";
        const pointers = Array.isArray(data[section.pointersKey]) ? data[section.pointersKey].join("\n") : (data[section.pointersKey] || "");
        scoreValues.push({ label: section.label, score, weightage: section.weightage });
        setCell(r, 0, section.label, { fill: headerFill, font: normalFont, alignment: leftWrap, border: thinBorder });
        setCell(r, 1, section.explanation, { font: normalFont, alignment: leftWrap, border: thinBorder });
        setCell(r, 2, String(score), { font: normalFont, alignment: centerWrap, border: thinBorder });
        setCell(r, 3, summary, { font: normalFont, alignment: leftWrap, border: thinBorder });
        setCell(r, 4, pointers, { font: normalFont, alignment: leftWrap, border: thinBorder });
        r++;
      });

      r += 2;
      setCell(r, 0, "Weighted CCFR Calculation", tableHeaderStyle);
      setCell(r, 1, "Weightage", tableHeaderStyle);
      setCell(r, 2, "% age", { ...tableHeaderStyle, alignment: centerWrap });
      setFormula(r, 3, "C1", tableHeaderStyle);
      r++;

      const weightedStartRow = r;
      scoreValues.forEach(sv => {
        const excelRow = r + 1;
        setCell(r, 0, sv.label, { fill: headerFill, font: normalFont, alignment: leftWrap, border: thinBorder });
        setCell(r, 1, String(sv.weightage), { font: normalFont, alignment: wrapAlign, border: thinBorder });
        setCell(r, 2, String(sv.score), { font: normalFont, alignment: centerWrap, border: thinBorder });
        setFormula(r, 3, `C${excelRow}*B${excelRow}`, { font: normalFont, alignment: wrapAlign, border: thinBorder });
        r++;
      });
      setFormula(0, 2, `SUM(D${weightedStartRow + 1}:D${r})`, { fill: headerFill, font: boldFont, alignment: centerWrap, border: thinBorder });
      ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: r - 1, c: 4 } });
      ws["!cols"] = [{ wch: 29 }, { wch: 78 }, { wch: 20 }, { wch: 37 }, { wch: 41 }];
    } else {
      // ===== CRITERIA REPORT EXCEL =====
      const candidateName = fileReport.candidate || fileReport.candidate_name || "";
      const totalScore = fileReport.total_score_percentage ?? fileReport.total_score_percent ?? fileReport.total_score ?? "";
      setCell(r, 0, "Candidate Name", { fill: headerFill, font: boldDisplayFont, alignment: wrapAlign, border: thinBorder });
      setCell(r, 1, candidateName, { font: boldDisplayFont, alignment: { vertical: "center" }, border: thinBorder });
      setCell(r, 2, String(totalScore), { fill: darkHeaderFill, font: boldFont, alignment: centerWrap, border: thinBorder });
      r++;

      for (const [key, value] of Object.entries(fileReport)) {
        if (["candidate", "candidate_name", "total_score_percentage", "total_score_percent", "total_score", "criteria_scores", "criteria_ex", "criteria_excluded", "comments", "CCFR Score"].includes(key)) continue;
        if (typeof value === "string" || typeof value === "number") {
          const label = key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          setCell(r, 0, label, { fill: headerFill, font: normalDisplayFont, alignment: wrapAlign, border: thinBorder });
          setCell(r, 1, String(value), { font: normalFont, alignment: { vertical: "center" }, border: thinBorder });
          r++;
        }
      }

      r = 5;
      const commentsVal = fileReport.comments || "";
      setCell(r, 0, "Criteria Analysis", { fill: darkHeaderFill, font: boldDisplayFont, alignment: wrapAlign, border: thinBorder });
      setCell(r, 1, commentsVal, { font: normalDisplayFont, alignment: leftWrap, border: thinBorder });
      r++;
      r++;

      const tableHeaderStyle = { fill: darkHeaderFill, font: boldDisplayFont, alignment: leftWrap, border: thinBorder };
      setCell(r, 1, "Criteria Report", tableHeaderStyle);
      setCell(r, 2, "Criteria", tableHeaderStyle);
      setCell(r, 3, "Score", { ...tableHeaderStyle, alignment: centerWrap });
      setCell(r, 4, "Justification", tableHeaderStyle);
      r++;

      const scores = fileReport.criteria_scores || [];
      let lastCategory = "";
      scores.forEach((item) => {
        const category = item.category || "";
        const criteria = item.criteria || item.requirement || "";
        const score = item.score ?? "";
        const justification = item.justification || item.comments || item.comment || "";
        const showCategory = category !== lastCategory;
        lastCategory = category;
        setCell(r, 1, showCategory ? category : "", { fill: showCategory ? categoryFill : undefined, font: normalDisplayFont, alignment: leftWrap, border: thinBorder });
        setCell(r, 2, criteria, { font: normalFont, alignment: leftWrap, border: thinBorder });
        setCell(r, 3, String(score), { font: normalFont, alignment: centerWrap, border: thinBorder });
        setCell(r, 4, justification, { font: normalFont, alignment: leftWrap, border: thinBorder });
        r++;
      });

      // Criteria excluded section
      const criteriaEx = fileReport.criteria_ex || fileReport.criteria_excluded;
      if (criteriaEx && ((typeof criteriaEx === "string" && criteriaEx.trim() !== "") ||
        (Array.isArray(criteriaEx) && criteriaEx.length > 0) ||
        (typeof criteriaEx === "object" && Object.keys(criteriaEx).length > 0))) {
        r++;
        setCell(r, 0, "Criteria Excluded", { fill: headerFill, font: boldFont, alignment: wrapAlign, border: thinBorder });
        if (typeof criteriaEx === "string") {
          setCell(r, 1, criteriaEx, { font: normalFont, alignment: leftWrap, border: thinBorder });
        } else if (Array.isArray(criteriaEx)) {
          criteriaEx.forEach((exItem) => {
            const exCategory = exItem.category || "";
            const exCriteria = exItem.criteria || "";
            const exReason = exItem.reason_for_exclusion || "";
            setCell(r, 1, exCategory, { font: normalFont, alignment: leftWrap, border: thinBorder });
            setCell(r, 2, exCriteria, { font: normalFont, alignment: leftWrap, border: thinBorder });
            setCell(r, 4, exReason, { font: normalFont, alignment: leftWrap, border: thinBorder });
            r++;
          });
        }
        r++;
      }

      ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: r - 1, c: 4 } });
      ws["!cols"] = [{ wch: 29 }, { wch: 60 }, { wch: 19 }, { wch: 16 }, { wch: 29 }];
    }

    const reportType = sessionStorage.getItem("typeOfReport") || "Compatibility";
    XLSX.utils.book_append_sheet(wb, ws, `${reportType} Report`);
    XLSX.writeFile(wb, `${filename.replace(/\.[^/.]+$/, "")} ${reportType} Report.xlsx`);
  };

  const userType = sessionStorage.getItem("type");

  return (
    <div className="job-page">
      {userType === "recruiter" ? <Recruiternavbar /> : <Companynavbar />}

      <ToastNotification
        show={ifMultipleFileUploadResponse}
        onClose={() => setIfMultipleFileUploadResponse(false)}
        message={alertmsg}
        variant={variant}
      />

      <div className="job-header-hero" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div className="job-header-content">
          <h1 className="job-main-title">Multiple Files Upload</h1>
          <p style={{ opacity: 0.9, fontSize: '1.1rem', maxWidth: '700px', margin: '0 auto' }}>
            Batch process resumes and generate detailed AI-driven alignment reports.
          </p>
        </div>
      </div>

      <div className="content-container" style={{ marginTop: '-40px' }}>
        {ifCompatibilityData && Report ? (
          <div className="sections-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <Button
                variant="light"
                onClick={() => { setIfCompatibilityData(false); setReport(null); setSelectedFiles([]); }}
                className="back-button-link"
                style={{ color: '#1e293b', background: 'white', border: '1px solid #e2e8f0' }}
              >
                <LuChevronLeft size={18} /> Upload New Files
              </Button>
            </div>

            {/* Summary Table Card */}
            <Card className="premium-section-card mb-4 shadow-sm">
              <div className="section-header" style={{ background: '#0e2c5c', color: 'white' }}>
                <LuSparkles size={20} className="me-2" />
                <h3 className="section-title" style={{ color: 'white', fontSize: '1.1rem' }}>Compatibility Summary</h3>
              </div>
              <div className="section-body p-0" style={{ overflowX: 'auto' }}>
                <table className="table mb-0" style={{ fontSize: '0.9rem' }}>
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4">Candidate File</th>
                      <th className="text-center">Fit Score</th>
                      <th className="text-center">Experience</th>
                      <th className="text-center">Domain</th>
                      <th className="text-center pe-4">CCFR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(Report).map(([fname, data], idx) => {
                      console.log("Report data for", fname, ":", JSON.stringify(data, null, 2));
                      const fit = data?.fit_score?.score_percentage ?? data?.fit_score ?? 0;
                      const exp = data?.experience_relevence_index?.score_percentage ?? data?.experience_relevence_index ?? 0;
                      const dom = data?.domain_fit_score?.score_percentage ?? data?.domain_fit_score ?? 0;
                      const ccfr = getCCFR(data?.["CCFR Score"]) ?? "—";
                      const fitC = scoreColor(fit), expC = scoreColor(exp), domC = scoreColor(dom);
                      return (
                        <tr key={idx} className="align-middle">
                          <td className="ps-4" style={{ fontWeight: 600 }}>{fname}</td>
                          <td className="text-center">
                            {fit > 0 && <span style={{ backgroundColor: fitC.bg, color: fitC.text, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>{fit}%</span>}
                          </td>
                          <td className="text-center">
                            {exp > 0 && <span style={{ backgroundColor: expC.bg, color: expC.text, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>{exp}%</span>}
                          </td>
                          <td className="text-center">
                            {dom > 0 && <span style={{ backgroundColor: domC.bg, color: domC.text, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 }}>{dom}%</span>}
                          </td>
                          <td className="text-center pe-4" style={{ fontWeight: 800, color: '#0e2c5c' }}>{ccfr}{typeof ccfr === 'number' ? '%' : ''}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Detailed Reports */}
            {Object.entries(Report).map(([filename, fileReport]) => (
              <Card key={filename} style={{ borderRadius: 16, border: 'none', boxShadow: '0 2px 16px rgba(0,0,0,.06)', marginBottom: 28, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ background: '#eff6ff', padding: 10, borderRadius: 10 }}><LuFile size={20} color="#0e2c5c" /></div>
                    <div>
                      <div style={{ fontWeight: 700, color: '#1e293b', fontSize: 15 }}>{filename}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>Compatibility Report</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button variant="outline-secondary" size="sm" style={{ borderRadius: 8, fontWeight: 600, fontSize: 13 }} onClick={() => {
                      const blob = new Blob([JSON.stringify(fileReport, null, 2)], { type: 'application/json' });
                      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
                      a.download = `${filename}_Report.json`; a.click();
                    }}><LuDownload size={14} /> JSON</Button>
                    <Button variant="success" size="sm" style={{ borderRadius: 8, fontWeight: 600, fontSize: 13 }} onClick={() => handleExcelDownload(filename, fileReport)}>
                      <LuDownload size={14} /> Excel</Button>
                  </div>
                </div>
                <CandidateReportBody report={fileReport} />
              </Card>
            ))}
          </div>
        ) : (
          <Card className="premium-section-card shadow-lg" style={{ maxWidth: '700px', margin: '0 auto', border: 'none' }}>
            <div className="section-body" style={{ padding: '40px' }}>
              <div
                {...getRootProps()}
                style={{
                  border: "2px dashed #cbd5e1",
                  borderRadius: "24px",
                  padding: selectedFiles.length > 0 ? "30px 20px 20px" : "60px 20px",
                  textAlign: "center",
                  cursor: "pointer",
                  background: isDragActive ? "#f0f9ff" : "#f8fafc",
                  transition: "all 0.3s ease",
                  marginBottom: '30px'
                }}
              >
                <input {...getInputProps()} />
                <LuUpload size={48} className="mb-3" color={isDragActive ? "#0ea5e9" : "#94a3b8"} />
                <h4 style={{ fontWeight: 800, marginBottom: 4 }}>Drag & Drop Resumes</h4>
                <p style={{ color: '#94a3b8', marginBottom: selectedFiles.length > 0 ? 16 : 0 }}>Accepts PDF and DOCX files. Batch process for faster analysis.</p>

                {selectedFiles.length > 0 && (
                  <div onClick={(e) => e.stopPropagation()} style={{ textAlign: 'left', marginTop: 8 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                      Staged Files ({selectedFiles.length})
                    </div>
                    <div style={{ display: 'grid', gap: 8 }}>
                      {selectedFiles.map((file, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#fff', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
                            <LuFile size={16} color="#0e2c5c" />
                            <span style={{ fontWeight: 600, fontSize: 13, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setSelectedFiles(prev => prev.filter((_, i) => i !== idx)); }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 16, padding: '2px 6px', borderRadius: 4, lineHeight: 1 }}
                            title="Remove file"
                          >✕</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Button
                className="apply-button-premium w-100 p-3"
                onClick={handleUpload}
                disabled={loading || selectedFiles.length === 0}
              >
                {loading ? <><Spinner animation="border" size="sm" className="me-2" /> Analyzing...</> : <><LuSparkles className="me-2" /> Start Analysis</>}
              </Button>
            </div>
          </Card>
        )}
      </div>
      <Footer />
      <style>{`
        .job-page { background: #f8fafc; min-height: 100vh; }
        .highlight-label { font-size: 0.7rem; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.1em; display: block; margin-bottom: 8px; }
        .bullet-list-container { background: #f8fafc; padding: 20px; border-radius: 16px; border-left: 5px solid #0e2c5c; margin-bottom: 15px; }
        .bullet-item-box { display: flex; gap: 12px; margin-bottom: 6px; }
        .bullet-dot { color: #0e2c5c; font-weight: bold; }
        .bullet-text { color: #334155; font-size: 0.95rem; }
        .detail-value-card { background: #f8fafc; padding: 15px; border-radius: 12px; border-left: 4px solid #1e293b; margin-bottom: 10px; }
        .detail-label { font-size: 0.65rem; color: #64748b; text-transform: uppercase; display: block; margin-bottom: 4px; }
        .detail-content { font-weight: 600; color: #0f172a; }
        .fw-600 { font-weight: 600; }
        .fw-800 { font-weight: 800; }
      `}</style>
    </div>
  );
}

export default DragorDropMultipleFiles;