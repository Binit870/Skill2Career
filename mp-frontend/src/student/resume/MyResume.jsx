import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  UploadCloud,
  FileText,
  PlusCircle,
  FileCheck2,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Target,
} from "lucide-react";
import API from "../../utils/api";
import { AuthContext } from "../../context/AuthContext";
import { applyAnalysisToProfile } from "../../utils/applyAnalysisToProfile";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const ROLE_OPTIONS = [
  { value: "", label: "Auto-detect best role from resume" },
  { value: "Frontend Developer", label: "Frontend Developer" },
  { value: "Backend Developer", label: "Backend Developer" },
  { value: "Full Stack Developer", label: "Full Stack Developer" },
  { value: "ML / Data Scientist", label: "ML / Data Scientist" },
  { value: "DevOps / Cloud Engineer", label: "DevOps / Cloud Engineer" },
  { value: "Mobile Developer", label: "Mobile Developer" },
  { value: "QA / Automation Engineer", label: "QA / Automation Engineer" },
];

const BUILD_FEATURES = [
  "Clean, ATS-friendly layout",
  "Guided section-by-section editor",
  "Instant preview & PDF download",
  "Saved to your account automatically",
];

const ANALYZE_FEATURES = [
  "Score against a role or pasted job description",
  "Blended ML ATS & placement score",
  "Auto-fill your profile from the resume",
  "Section audit, verbs & missing-skill plan",
];

function FeatureCard({ icon: Icon, iconAccent, title, desc, features, cta }) {
  return (
    <div className="bg-white border border-mist rounded-lg shadow-card hover:shadow-card-hover transition-shadow p-6 flex flex-col">
      <div className="flex items-start gap-3.5 mb-5">
        <div className={`w-11 h-11 shrink-0 rounded-md flex items-center justify-center ${iconAccent}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="font-display text-base font-bold text-ink mb-0.5">{title}</p>
          <p className="text-xs text-muted leading-relaxed">{desc}</p>
        </div>
      </div>

      <ul className="flex flex-col gap-2 mb-6 flex-1">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-xs text-ink/75">
            <span className="w-1.5 h-1.5 rounded-full bg-navy shrink-0" />
            {f}
          </li>
        ))}
      </ul>

      {cta}
    </div>
  );
}

const MyResume = () => {
  const { refreshUser } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [autoFillProfile, setAutoFillProfile] = useState(true);
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const pickFile = (selected) => {
    setErrorMsg("");
    if (!selected) return;
    const isPdf = selected.type === "application/pdf" || selected.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      const msg = "Only text-based PDF files are supported for resume analysis.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    if (selected.size > MAX_SIZE_BYTES) {
      const msg = "File is larger than 5 MB. Please upload a smaller PDF.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    setFile(selected);
  };

  const handleUpload = async () => {
    if (!file) {
      const msg = "Please select a PDF file first.";
      setErrorMsg(msg);
      return toast.error(msg);
    }
    setErrorMsg("");
    const fd = new FormData();
    fd.append("resume", file);
    if (targetRole) fd.append("targetRole", targetRole);
    if (jobDescription.trim()) fd.append("jobDescription", jobDescription.trim());

    try {
      setLoading(true);
      const r = await API.post("/api/resume/analyze", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (autoFillProfile) {
        try {
          const resumeFd = new FormData();
          resumeFd.append("resume", file);
          await API.put("/api/profile/student", resumeFd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          await applyAnalysisToProfile(r.data);
          await refreshUser?.();
          toast.success("Resume analyzed & profile updated!");
        } catch (profileErr) {
          console.error("Auto-fill warning:", profileErr);
          toast.success("Resume analyzed! Review extracted details on the report.");
        }
      } else {
        toast.success("Resume analyzed successfully!");
      }

      navigate("/student/analyze", { state: r.data });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Could not analyze this resume. Please upload a text-based PDF and try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    pickFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest uppercase text-navy mb-2">
          <ShieldCheck className="w-3.5 h-3.5" /> Career Tools
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          Resume Center
        </h1>
        <p className="text-sm text-muted mt-1 max-w-lg leading-relaxed">
          Build an ATS-friendly resume or upload a text-based PDF to score it against a target role or exact job description.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <FeatureCard
          icon={PlusCircle}
          iconAccent="bg-tint text-navy"
          title="Resume Builder"
          desc="Create a structured resume using our guided editor"
          features={BUILD_FEATURES}
          cta={
            <button
              onClick={() => navigate("/student/resume-builder")}
              className="w-full py-2.5 rounded-md bg-midnight hover:bg-navy text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <PlusCircle className="w-4 h-4" /> Build My Resume
            </button>
          }
        />

        <FeatureCard
          icon={Sparkles}
          iconAccent="bg-cream text-cream-ink"
          title="ML Resume Analyzer"
          desc="Get clear benchmarked feedback and auto-fill your profile"
          features={ANALYZE_FEATURES}
          cta={
            <button
              onClick={() => document.getElementById("mr-drop-input")?.click()}
              className="w-full py-2.5 rounded-md bg-navy hover:bg-midnight text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <UploadCloud className="w-4 h-4" /> Choose PDF to Analyze
            </button>
          }
        />
      </div>

      {/* Upload + Benchmark Basis Zone */}
      <div className="bg-white border border-mist rounded-lg shadow-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-3.5 pb-4 border-b border-mist flex-wrap">
          <div className="w-10 h-10 shrink-0 rounded-md flex items-center justify-center bg-tint text-navy">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-ink">Upload &amp; Choose Analysis Basis</p>
            <p className="text-xs text-muted">Text-based PDF only · Max 5 MB</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-navy bg-tint px-2.5 py-1 rounded">
            <Sparkles className="w-3 h-3" /> ML Powered
          </span>
        </div>

        {/* Target Role & Optional JD */}
        <div className="grid grid-cols-1 gap-4 bg-paper/70 border border-mist rounded-md p-4">
          <label className="block space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Target className="w-3.5 h-3.5 text-navy" /> What role should we score against?
            </span>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-mist bg-white text-sm text-ink focus:outline-none focus:border-navy"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">
              Paste a Job Description <span className="text-muted font-normal">(optional — gives exact JD keyword &amp; semantic match)</span>
            </span>
            <textarea
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job posting requirements, skills, and responsibilities here…"
              className="w-full px-3 py-2 rounded-md border border-mist bg-white text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-navy resize-y"
            />
          </label>

          <label className="flex items-start gap-2.5 text-xs text-ink cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoFillProfile}
              onChange={(e) => setAutoFillProfile(e.target.checked)}
              className="mt-0.5 accent-navy"
            />
            <span>
              <strong>Auto-fill my student profile</strong> with the name, phone, college, branch, graduation year, CGPA, and skills extracted from this resume (and attach it as my profile PDF).
            </span>
          </label>
        </div>

        {errorMsg && (
          <div role="alert" className="flex items-start gap-2.5 p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <label className="block">
          <input
            id="mr-drop-input"
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={(e) => pickFile(e.target.files[0])}
          />
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={handleDrop}
            className={`border-[1.5px] border-dashed rounded-lg px-6 py-9 text-center cursor-pointer transition-colors ${
              file
                ? "border-navy border-solid bg-tint/40"
                : drag
                  ? "border-navy bg-tint/50"
                  : "border-mist bg-paper/60 hover:border-navy/50"
            }`}
          >
            <div className={`w-11 h-11 mx-auto mb-3 rounded-md bg-white border border-mist flex items-center justify-center ${file ? "text-navy" : "text-muted"}`}>
              <UploadCloud className="w-5 h-5" />
            </div>
            {file ? (
              <>
                <div className="inline-flex items-center gap-1.5 bg-midnight text-white px-3 py-1 rounded text-xs font-semibold mb-1.5 max-w-full truncate">
                  <FileText className="w-3.5 h-3.5 shrink-0" /> {file.name}
                </div>
                <p className="text-xs text-muted">
                  {(file.size / 1024).toFixed(0)} KB · Click to replace
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-ink mb-1">Drag your PDF resume here</p>
                <p className="text-xs text-muted">or click to browse your files</p>
              </>
            )}
          </div>
        </label>

        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className="w-full py-3 rounded-md bg-navy hover:bg-midnight disabled:bg-navy/40 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Analyzing resume{autoFillProfile ? " & updating profile" : ""}…
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Analyze Resume <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default MyResume;
