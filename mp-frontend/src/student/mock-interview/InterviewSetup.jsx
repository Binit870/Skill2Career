import { useState, useContext, useRef } from "react";
import {
  ChevronDown,
  AlertCircle,
  RefreshCw,
  Briefcase,
  FileText,
  UploadCloud,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { generateQuestions, generateFromResume } from "../../services/mockInterviewService";
import { AuthContext } from "../../context/AuthContext";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const DIFFICULTY_OPTIONS = [
  { label: "Easy", value: "easy", cls: "border-navy bg-tint text-navy font-semibold" },
  { label: "Medium", value: "medium", cls: "border-gold bg-cream text-cream-ink font-semibold" },
  { label: "Hard", value: "hard", cls: "border-red-300 bg-red-50 text-red-700 font-semibold" },
];

const QUESTION_COUNTS = [5, 8, 10];

export const ROLE_GROUPS = [
  {
    label: "Software & Web Development",
    options: [
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Developer",
      "Software Engineer",
      "MERN Stack Developer",
      "Java Developer",
      "Python Developer",
      "React Developer",
    ],
  },
  {
    label: "Data, AI & Analytics",
    options: [
      "Data Scientist",
      "Machine Learning Engineer",
      "AI Engineer",
      "Data Analyst",
      "Business Intelligence Analyst",
    ],
  },
  {
    label: "Cloud, DevOps & Systems",
    options: [
      "DevOps Engineer",
      "Cloud Engineer",
      "Site Reliability Engineer",
      "Database Administrator",
      "System Design / Architect",
    ],
  },
  {
    label: "Mobile & Embedded",
    options: ["Android Developer", "iOS Developer", "React Native Developer", "Flutter Developer"],
  },
  {
    label: "Security & Quality",
    options: ["Cybersecurity Analyst", "QA / Automation Engineer", "Manual Test Engineer"],
  },
  {
    label: "Design & Product",
    options: ["UI/UX Designer", "Product Manager", "Graphic Designer"],
  },
  {
    label: "Business, Marketing & Operations",
    options: [
      "Digital Marketing Specialist",
      "Business Analyst",
      "Sales Executive",
      "Operations Manager",
      "Financial Analyst",
      "Accountant",
    ],
  },
  {
    label: "Core Engineering",
    options: ["Mechanical Engineer", "Electrical Engineer", "Civil Engineer", "Electronics Engineer"],
  },
  {
    label: "HR & Campus Placements",
    options: ["HR / Behavioral Round", "HR Manager", "Campus Placement Fresher", "Customer Support Specialist"],
  },
];

export default function InterviewSetup({ onReady, setLoading }) {
  const { user } = useContext(AuthContext);
  const fileRef = useRef(null);

  const [mode, setMode] = useState("resume"); // "resume" | "role"
  const [selectedRole, setSelectedRole] = useState("Software Engineer");
  const [difficulty, setDifficulty] = useState("medium");
  const [numQuestions, setNumQuestions] = useState(8);
  const [resumeFile, setResumeFile] = useState(null);
  const [useProfileResume, setUseProfileResume] = useState(Boolean(user?.resume));
  const [localLoading, setLocalLoading] = useState(false);
  const [error, setError] = useState(null);

  const hasSavedResume = Boolean(user?.resume);

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) return;
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Only text-based PDF resumes are supported.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("Resume PDF must be 5 MB or smaller.");
      return;
    }
    setResumeFile(file);
    setUseProfileResume(false);
  };

  const startInterview = async () => {
    setError(null);
    if (!selectedRole) {
      setError("Please select a target role to continue.");
      return;
    }

    if (mode === "resume" && !resumeFile && !useProfileResume) {
      setError("Please upload a PDF resume or switch to Role-Based mode.");
      return;
    }

    try {
      setLocalLoading(true);
      setLoading(true);

      if (mode === "resume") {
        const fd = new FormData();
        fd.append("role", selectedRole);
        fd.append("difficulty", difficulty);
        fd.append("num_questions", String(numQuestions));
        if (resumeFile) {
          fd.append("resume", resumeFile);
        } else {
          fd.append("useProfileResume", "true");
        }
        const data = await generateFromResume(fd);
        onReady({
          sessionId: data.sessionId,
          role: data.role || selectedRole,
          difficulty,
          source: "resume",
          questions: data.questions,
          extractedSummary: data.extractedSummary || {},
        });
      } else {
        const data = await generateQuestions({
          role: selectedRole,
          difficulty,
          num_questions: numQuestions,
        });
        onReady({
          sessionId: data.sessionId,
          role: selectedRole,
          difficulty,
          source: "role",
          questions: data.questions,
          extractedSummary: null,
        });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Failed to generate interview questions. Please try again.";
      setError(msg);
      setLoading(false);
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-mist shadow-card px-5 sm:px-9 py-7 sm:py-9 max-w-[580px] mx-auto w-full space-y-6">
      {/* Header */}
      <div className="text-center space-y-1.5">
        <div className="w-12 h-12 rounded-lg bg-tint border border-navy/15 inline-flex items-center justify-center mb-1">
          <Sparkles className="w-5 h-5 text-navy" />
        </div>
        <h2 className="font-display text-xl font-bold text-ink tracking-tight">
          Configure Your Mock Interview
        </h2>
        <p className="text-muted text-sm">
          Practice with questions tailored to your actual resume or any target role.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-md bg-paper border border-mist">
        <button
          type="button"
          onClick={() => { setMode("resume"); setError(null); }}
          className={`flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold transition-colors ${
            mode === "resume" ? "bg-navy text-white shadow-sm" : "text-muted hover:text-ink"
          }`}
        >
          <FileText className="w-3.5 h-3.5" /> Resume-Based
        </button>
        <button
          type="button"
          onClick={() => { setMode("role"); setError(null); }}
          className={`flex items-center justify-center gap-2 py-2 rounded text-xs font-semibold transition-colors ${
            mode === "role" ? "bg-navy text-white shadow-sm" : "text-muted hover:text-ink"
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" /> Role-Based
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <p className="text-xs text-red-800 font-medium">{error}</p>
        </div>
      )}

      {/* Resume Upload Panel (when in Resume-Based mode) */}
      {mode === "resume" && (
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
            Your Resume (PDF)
          </label>

          {hasSavedResume && (
            <button
              type="button"
              onClick={() => { setUseProfileResume(true); setResumeFile(null); setError(null); }}
              className={`w-full text-left px-3.5 py-2.5 rounded-md border text-xs flex items-center justify-between transition-colors ${
                useProfileResume && !resumeFile
                  ? "border-navy bg-tint text-navy font-semibold"
                  : "border-mist bg-paper/50 text-ink hover:border-navy/40"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Use my saved profile resume
              </span>
              <span className="text-[11px] opacity-75">Ready</span>
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={handleFilePick}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={`w-full border-[1.5px] border-dashed rounded-md px-4 py-5 text-center transition-colors ${
              resumeFile
                ? "border-navy bg-tint/40 border-solid"
                : "border-mist bg-paper/50 hover:border-navy/50"
            }`}
          >
            <UploadCloud className={`w-5 h-5 mx-auto mb-1.5 ${resumeFile ? "text-navy" : "text-muted"}`} />
            {resumeFile ? (
              <p className="text-xs font-semibold text-ink truncate">
                {resumeFile.name} ({(resumeFile.size / 1024).toFixed(0)} KB) — click to replace
              </p>
            ) : (
              <p className="text-xs font-medium text-muted">
                {hasSavedResume ? "Or upload a different PDF resume (max 5 MB)" : "Click to upload your text-based PDF resume (max 5 MB)"}
              </p>
            )}
          </button>
          <p className="text-[11px] text-muted">
            Questions will be generated from your actual <strong>skills, projects, and internships</strong>.
          </p>
        </div>
      )}

      {/* Role Selector (all industries & tracks) */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
          Target Role
        </label>
        <div className="relative">
          <select
            value={selectedRole}
            onChange={(e) => { setSelectedRole(e.target.value); setError(null); }}
            className="w-full pl-3.5 pr-10 py-2.5 rounded-md border border-mist text-sm text-ink font-medium appearance-none outline-none cursor-pointer focus:border-navy bg-white"
          >
            {ROLE_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Difficulty + Question Count */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
            Difficulty
          </label>
          <div className="flex gap-1.5">
            {DIFFICULTY_OPTIONS.map((d) => (
              <button
                type="button"
                key={d.value}
                onClick={() => setDifficulty(d.value)}
                className={`flex-1 py-2 px-2 rounded-md text-xs transition-colors border ${
                  difficulty === d.value ? d.cls : "border-mist text-muted bg-white hover:border-navy/30"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-muted uppercase tracking-wider">
            Questions
          </label>
          <div className="flex gap-1.5">
            {QUESTION_COUNTS.map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setNumQuestions(n)}
                className={`flex-1 py-2 px-2 rounded-md text-xs font-semibold transition-colors border ${
                  numQuestions === n
                    ? "border-navy bg-tint text-navy"
                    : "border-mist text-muted bg-white hover:border-navy/30"
                }`}
              >
                {n} Qs
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Start Button */}
      <button
        type="button"
        onClick={startInterview}
        disabled={localLoading}
        className="w-full py-3 rounded-md bg-navy hover:bg-midnight disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
      >
        {localLoading ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            {mode === "resume" ? "Reading resume & crafting questions…" : "Generating questions…"}
          </>
        ) : (
          mode === "resume" ? "Start Resume-Based Interview →" : "Start Role-Based Interview →"
        )}
      </button>
    </div>
  );
}
