import { useState, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  UploadCloud,
  PlusCircle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  SkipForward,
  UserCheck,
} from "lucide-react";
import API from "../../utils/api";
import { AuthContext } from "../../context/AuthContext";
import { applyAnalysisToProfile } from "../../utils/applyAnalysisToProfile";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const QUICK_SKILLS = [
  "React", "JavaScript", "TypeScript", "Node.js", "Python",
  "Java", "SQL", "MongoDB", "Docker", "Git", "HTML", "CSS",
  "Machine Learning", "REST APIs",
];

export default function OnboardingProfile() {
  const navigate = useNavigate();
  const { user, refreshUser } = useContext(AuthContext);
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState(user?.phone || "");
  const [college, setCollege] = useState(user?.college || "");
  const [branch, setBranch] = useState(user?.branch || "");
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || "");
  const [selectedSkills, setSelectedSkills] = useState(user?.skills || []);
  const [customSkill, setCustomSkill] = useState("");
  const [savingBasics, setSavingBasics] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = (e) => {
    e.preventDefault();
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!selectedSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkill("");
  };

  const handleSaveBasics = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (graduationYear && (Number(graduationYear) < 1950 || Number(graduationYear) > 2100)) {
      setErrorMsg("Please enter a valid graduation year (e.g., 2026).");
      return;
    }

    setSavingBasics(true);
    try {
      const fd = new FormData();
      if (phone.trim()) fd.append("phone", phone.trim());
      if (college.trim()) fd.append("college", college.trim());
      if (branch.trim()) fd.append("branch", branch.trim());
      if (graduationYear) fd.append("graduationYear", String(graduationYear));
      selectedSkills.forEach((sk) => fd.append("skills", sk));

      await API.put("/api/profile/student", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser?.();
      setStep(2);
    } catch (err) {
      const msg = err.response?.data?.message || "Could not save your details. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSavingBasics(false);
    }
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setErrorMsg("");

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setErrorMsg("Only PDF files are supported. Please choose a text-based .pdf resume.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg("File exceeds the 5 MB limit. Please upload a smaller PDF.");
      return;
    }

    setUploading(true);
    try {
      setStatusText("Analyzing your resume with ML…");
      const fd = new FormData();
      fd.append("resume", file);
      const { data: analysisResult } = await API.post("/api/resume/analyze", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setStatusText("Attaching resume to your profile…");
      const resumeFd = new FormData();
      resumeFd.append("resume", file);
      await API.put("/api/profile/student", resumeFd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setStatusText("Updating extracted skills…");
      await applyAnalysisToProfile(analysisResult);
      await refreshUser?.();

      toast.success("Profile ready! Here is your resume analysis.");
      navigate("/student/analyze", { state: analysisResult });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Could not process that PDF. Try another text-based PDF, build one now, or skip for now.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      setStatusText("");
    }
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl space-y-6">
        {/* Progress Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-lg bg-tint text-navy flex items-center justify-center mx-auto">
            <UserCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Welcome to Skill2Career{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-sm text-muted">
            Two quick steps to unlock accurate job matches and resume insights.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2 text-xs font-semibold">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${step === 1 ? "bg-navy text-white" : "bg-tint text-navy"}`}>
              {step > 1 ? <CheckCircle2 className="w-3.5 h-3.5" /> : "1"} Basics &amp; Skills
            </span>
            <span className="w-6 h-px bg-mist" />
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${step === 2 ? "bg-navy text-white" : "bg-white border border-mist text-muted"}`}>
              2 Resume Setup
            </span>
          </div>
        </div>

        {/* Inline Error Banner */}
        {errorMsg && (
          <div role="alert" className="flex items-start gap-2.5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1 — Basics & Skills */}
        {step === 1 && (
          <form onSubmit={handleSaveBasics} className="bg-white border border-mist rounded-lg shadow-card p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/75">College / University</span>
                <input
                  type="text"
                  placeholder="e.g., NIT Jamshedpur"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-mist bg-paper/40 text-sm text-ink focus:outline-none focus:border-navy"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/75">Branch / Major</span>
                <input
                  type="text"
                  placeholder="e.g., Computer Science"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-mist bg-paper/40 text-sm text-ink focus:outline-none focus:border-navy"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/75">Phone (optional)</span>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-mist bg-paper/40 text-sm text-ink focus:outline-none focus:border-navy"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink/75">Graduation Year</span>
                <input
                  type="number"
                  min={1950}
                  max={2100}
                  placeholder="e.g., 2026"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-mist bg-paper/40 text-sm text-ink focus:outline-none focus:border-navy"
                />
              </label>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-mist">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink/75">Select your skills</span>
                <span className="text-xs text-muted">{selectedSkills.length} selected</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_SKILLS.map((sk) => {
                  const active = selectedSkills.includes(sk);
                  return (
                    <button
                      type="button"
                      key={sk}
                      onClick={() => toggleSkill(sk)}
                      className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
                        active
                          ? "bg-navy text-white border-navy"
                          : "bg-paper text-muted border-mist hover:text-ink hover:border-navy/40"
                      }`}
                    >
                      {sk}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add another skill (e.g., Next.js)"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-md border border-mist bg-paper/40 text-xs text-ink focus:outline-none focus:border-navy"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="px-3.5 py-2 rounded-md border border-mist text-xs font-semibold text-ink hover:bg-paper"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/student-dashboard")}
                className="text-xs font-medium text-muted hover:text-ink inline-flex items-center gap-1"
              >
                <SkipForward className="w-3.5 h-3.5" /> Skip setup for now
              </button>
              <button
                type="submit"
                disabled={savingBasics}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-navy text-white text-sm font-semibold hover:bg-midnight transition-colors disabled:opacity-60"
              >
                {savingBasics ? "Saving…" : "Continue to Resume"}
                {!savingBasics && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </form>
        )}

        {/* STEP 2 — Resume Setup */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="group text-left bg-white rounded-lg border border-navy/30 hover:border-navy shadow-card hover:shadow-card-hover transition-all p-6 disabled:opacity-60"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  hidden
                  onChange={handleFileSelected}
                />
                <div className="w-11 h-11 rounded-md bg-tint flex items-center justify-center mb-4 group-hover:bg-navy group-hover:text-white text-navy transition-colors">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <h2 className="font-display text-base font-bold text-ink mb-1">
                  {uploading ? statusText || "Processing…" : "Upload your resume PDF"}
                </h2>
                <p className="text-xs text-muted leading-relaxed mb-4">
                  Text-based PDF (max 5 MB). We’ll analyze your ATS score, detect skills, and attach it to your profile.
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy">
                  {uploading ? (
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-navy/30 border-t-navy animate-spin" />
                  ) : (
                    <>Choose PDF <ArrowRight className="w-3.5 h-3.5" /></>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/student/resume-builder?onboarding=true")}
                disabled={uploading}
                className="group text-left bg-white rounded-lg border border-mist hover:border-navy/40 shadow-card hover:shadow-card-hover transition-all p-6 disabled:opacity-60"
              >
                <div className="w-11 h-11 rounded-md bg-cream flex items-center justify-center mb-4 group-hover:bg-midnight group-hover:text-white text-cream-ink transition-colors">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <h2 className="font-display text-base font-bold text-ink mb-1">
                  Build a resume now
                </h2>
                <p className="text-xs text-muted leading-relaxed mb-4">
                  Use our guided section editor to create a clean resume and save it to your account.
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                  Open Builder <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 px-1">
              <button
                type="button"
                disabled={uploading}
                onClick={() => { setErrorMsg(""); setStep(1); }}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => navigate("/student-dashboard")}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink"
              >
                <SkipForward className="w-3.5 h-3.5" /> Go to dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
