import { useLocation, useNavigate } from "react-router-dom";
import { useRef } from "react";
import html2pdf from "html2pdf.js";
import { RiArrowLeftLine, RiDownloadLine } from "react-icons/ri";
import ResumeSheet from "./ResumeSheet";

const S = `
  .rv-page {
    background: #FAF8F3;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    padding: 0.5rem 0 3rem;
  }

  .rv-wrap {
    max-width: 820px;
    margin: 0 auto;
  }

  .rv-bar {
    background: #0F243D;
    border-radius: 8px;
    margin-bottom: 1.25rem;
  }
  .rv-bar-inner {
    padding: 1rem 1.4rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
  .rv-bar-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
  .rv-eyebrow {
    font-size: 11px; font-weight: 600; letter-spacing: .12em;
    text-transform: uppercase; color: rgba(244,239,225,0.7); margin: 0 0 2px;
  }
  .rv-title { font-size: clamp(1.1rem, 2.5vw, 1.4rem); font-weight: 700; color: #fff; line-height: 1.15; margin: 0; }
  .rv-bar-actions { display: flex; align-items: center; gap: .5rem; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }

  .rv-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: .5rem .95rem; border-radius: 6px;
    font-size: .8rem; font-weight: 600;
    cursor: pointer; transition: all .15s; white-space: nowrap; border: none;
  }
  .rv-btn-ghost { background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.22); color: #fff; }
  .rv-btn-ghost:hover { background: rgba(255,255,255,.2); }
  .rv-btn-primary { background: #FFFFFF; color: #0F243D; }
  .rv-btn-primary:hover { background: #F4EFE1; }

  .rv-paper-frame {
    border: 1px solid #E4E2DA;
    border-radius: 8px;
    overflow: hidden;
    background: #FFFFFF;
    box-shadow: 0 1px 3px rgba(15,36,61,0.06);
  }

  .rv-err {
    min-height: 60vh; background: #FAF8F3;
    display: flex; align-items: center; justify-content: center; padding: 2rem;
  }
  .rv-err-card {
    background: #fff; border: 1px solid #E4E2DA; border-radius: 8px;
    padding: 2rem; text-align: center; max-width: 340px; width: 100%;
  }
  .rv-err-title { font-size: 1rem; font-weight: 600; color: #132030; margin-bottom: 1rem; }
  .rv-err-btn {
    padding: .55rem 1.3rem; border-radius: 6px; background: #1E3A5F; color: #fff;
    border: none; font-size: .85rem; font-weight: 600; cursor: pointer;
  }
  .rv-err-btn:hover { background: #0F243D; }

  @media print {
    .rv-page { background: white !important; padding: 0 !important; }
    .rv-bar  { display: none !important; }
    .rv-paper-frame { border: none !important; box-shadow: none !important; border-radius: 0 !important; }
    .rv-sheet { padding: .4in !important; }
  }

  @media (max-width: 540px) {
    .rv-bar-inner { padding: .85rem 1rem; }
    .rv-btn { font-size: .74rem; padding: .44rem .75rem; }
  }
  @media (max-width: 380px) {
    .rv-title { font-size: 1rem; }
    .rv-btn span { display: none; }
  }
`;

const ResumeView = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const resumeRef = useRef();

  const stateData = location.state?.resume;
  const resume = stateData?.data || stateData;

  const handleDownload = async () => {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const opt = {
      margin: [0.3, 0.3, 0.3, 0.3],
      filename: `${resume?.fullName || resume?.fn || "resume"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 3,
        useCORS: true,
        backgroundColor: "#FFFFFF",
        onclone: (clonedDoc) => {
          // html2canvas draws inline SVG icons ~4–5px higher than adjacent text baselines
          clonedDoc.querySelectorAll(".rv-icon-wrap").forEach((el) => {
            el.style.position = "relative";
            el.style.top = "6px";
          });
        },
      },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };
    html2pdf().set(opt).from(resumeRef.current).save();
  };

  if (!resume) {
    return (
      <>
        <style>{S}</style>
        <div className="rv-err">
          <div className="rv-err-card">
            <p className="rv-err-title">No resume data found</p>
            <button className="rv-err-btn" onClick={() => navigate("/student/resume-builder")}>
              Go to Builder
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{S}</style>
      <div className="rv-page">
        <div className="rv-wrap">
          <div className="rv-bar">
            <div className="rv-bar-inner">
              <div className="rv-bar-left">
                <div>
                  <p className="rv-eyebrow">Resume Studio</p>
                  <h1 className="rv-title">Resume Preview</h1>
                </div>
              </div>
              <div className="rv-bar-actions">
                <button className="rv-btn rv-btn-ghost" onClick={() => navigate("/student/resume-builder")}>
                  <RiArrowLeftLine /> <span>Back</span>
                </button>
                <button className="rv-btn rv-btn-primary" onClick={handleDownload}>
                  <RiDownloadLine /> <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rv-paper-frame">
            <ResumeSheet ref={resumeRef} resume={resume} />
          </div>
        </div>
      </div>
    </>
  );
};

export default ResumeView;
