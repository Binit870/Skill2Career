import { useState, useEffect } from "react";
import { Sparkles, Briefcase, MessageSquare, FileText, History, Clock, ArrowLeft } from "lucide-react";
import InterviewSetup from "./InterviewSetup";
import InterviewSession from "./InterviewSession";
import FeedbackReport from "./FeedbackReport";
import { getInterviewHistory } from "../../services/mockInterviewService";

const STEPS = [
  { id: "setup", label: "Setup", icon: Briefcase },
  { id: "interview", label: "Interview", icon: MessageSquare },
  { id: "feedback", label: "Feedback", icon: FileText },
];

export default function MockInterview() {
  const [step, setStep] = useState("setup");
  const [sessionId, setSessionId] = useState(null);
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [source, setSource] = useState("role");
  const [extractedSummary, setExtractedSummary] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (step !== "history") return;
    setLoadingHistory(true);
    getInterviewHistory()
      .then((rows) => setHistory(rows))
      .catch(() => setHistory([]))
      .finally(() => setLoadingHistory(false));
  }, [step]);

  const handleInterviewReady = ({
    sessionId: sid,
    role: r,
    difficulty: d = "medium",
    source: src = "role",
    questions: q,
    extractedSummary: summary = null,
  }) => {
    setSessionId(sid || null);
    setRole(r);
    setDifficulty(d);
    setSource(src);
    setExtractedSummary(summary);
    setQuestions(q);
    setResponses([]);
    setLoading(false);
    setStep("interview");
  };

  const currentIndex = Math.max(0, STEPS.findIndex((s) => s.id === step));

  return (
    <div className="bg-paper flex flex-col max-w-4xl mx-auto">
      {/* HEADER */}
      <header className="flex justify-between items-center px-5 py-4 bg-white border border-mist rounded-t-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-tint border border-navy/15 flex items-center justify-center">
            <Sparkles size={15} className="text-navy" />
          </div>
          <div>
            <span className="text-sm font-bold text-ink tracking-tight block leading-none">
              Mock Interview
            </span>
            {source === "resume" && step === "interview" && (
              <span className="text-[11px] font-medium text-navy">Personalized from your resume</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {step === "history" ? (
            <button
              type="button"
              onClick={() => setStep("setup")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy px-3 py-1.5 rounded-md border border-mist hover:bg-paper"
            >
              <ArrowLeft size={13} /> Back to Setup
            </button>
          ) : step !== "interview" ? (
            <button
              type="button"
              onClick={() => setStep("history")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink px-3 py-1.5 rounded-md border border-mist hover:bg-paper"
            >
              <History size={13} /> History
            </button>
          ) : null}

          {step !== "history" && (
            <span className="text-xs font-semibold text-muted bg-paper px-2.5 py-1 rounded border border-mist tabular-nums">
              {currentIndex + 1} / {STEPS.length}
            </span>
          )}
        </div>
      </header>

      {/* STEPPER */}
      {step !== "history" && (
        <div className="bg-white border-x border-b border-mist px-4 sm:px-8 py-4">
          <div className="max-w-[460px] mx-auto relative">
            <div className="absolute top-4 left-[12%] right-[12%] h-px bg-mist z-0">
              <div
                className="h-full bg-navy transition-all duration-500"
                style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
              />
            </div>

            <div className="flex justify-between relative z-10">
              {STEPS.map((s, index) => {
                const done = index < currentIndex;
                const active = index === currentIndex;
                const Icon = s.icon;
                return (
                  <div key={s.id} className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        done || active
                          ? "bg-tint border border-navy/30 text-navy"
                          : "bg-white border border-mist text-muted/40"
                      } ${active ? "ring-4 ring-navy/10" : ""}`}
                    >
                      <Icon size={14} />
                    </div>
                    <span className={`text-[11px] font-semibold uppercase tracking-wide ${done || active ? "text-navy" : "text-muted/60"}`}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MAIN */}
      <main className="py-6 space-y-4">
        {/* Detected Resume Context Banner during interview */}
        {step === "interview" && source === "resume" && extractedSummary && (
          <div className="bg-tint/70 border border-navy/20 rounded-lg px-4 py-3 text-xs text-ink flex flex-wrap items-center gap-2">
            <span className="font-bold text-navy uppercase tracking-wider text-[10px]">
              Resume Context
            </span>
            {extractedSummary.skills?.slice(0, 6).map((sk) => (
              <span key={sk} className="px-2 py-0.5 rounded bg-white border border-mist text-ink font-medium">
                {sk}
              </span>
            ))}
            {extractedSummary.projects?.[0] && (
              <span className="px-2 py-0.5 rounded bg-cream text-cream-ink font-medium truncate max-w-[260px]">
                Project: {extractedSummary.projects[0]}
              </span>
            )}
          </div>
        )}

        {loading && (
          <div className="bg-white border border-mist rounded-lg flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-mist border-t-navy animate-spin" />
            <p className="text-muted mt-3.5 text-sm font-medium">Preparing your interview…</p>
          </div>
        )}

        {!loading && step === "setup" && (
          <InterviewSetup onReady={handleInterviewReady} setLoading={setLoading} />
        )}

        {!loading && step === "interview" && (
          <InterviewSession
            sessionId={sessionId}
            role={role}
            difficulty={difficulty}
            questions={questions}
            responses={responses}
            setResponses={setResponses}
            setFeedback={setFeedback}
            setStep={setStep}
          />
        )}

        {!loading && step === "feedback" && (
          <FeedbackReport
            feedback={feedback}
            role={role}
            responses={responses}
            setStep={setStep}
          />
        )}

        {!loading && step === "history" && (
          <div className="bg-white border border-mist rounded-lg shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-mist pb-3">
              <h2 className="font-display text-lg font-bold text-ink">Past Mock Interviews</h2>
              <span className="text-xs text-muted">{history.length} saved</span>
            </div>

            {loadingHistory ? (
              <div className="py-12 text-center text-sm text-muted">Loading history…</div>
            ) : history.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-muted">No completed mock interviews yet.</p>
                <button
                  type="button"
                  onClick={() => setStep("setup")}
                  className="px-4 py-2 rounded-md bg-navy text-white text-xs font-semibold hover:bg-midnight"
                >
                  Start your first interview
                </button>
              </div>
            ) : (
              <div className="divide-y divide-mist">
                {history.map((item) => (
                  <div key={item._id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{item.role}</p>
                      <p className="text-xs text-muted inline-flex items-center gap-2 mt-0.5 capitalize">
                        <span>{item.difficulty || "medium"}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded text-xs font-bold tabular-nums border ${
                          item.overallScore >= 8
                            ? "bg-tint text-navy border-navy/20"
                            : item.overallScore >= 5
                              ? "bg-cream text-cream-ink border-mist"
                              : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {item.overallScore}/10
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setRole(item.role);
                          setFeedback({ overall_score: item.overallScore, results: item.results || [] });
                          setStep("feedback");
                        }}
                        className="px-3 py-1 rounded border border-mist text-xs font-medium text-ink hover:bg-paper"
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
