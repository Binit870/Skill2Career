import { useEffect, useState, useContext } from "react";
import { useLocation, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  UploadCloud,
  Sparkles,
  FileText,
  Target,
  TrendingUp,
  Briefcase,
  Lightbulb,
  ExternalLink,
  Award,
  Clock,
  UserCheck,
} from "lucide-react";
import API from "../../utils/api";
import { AuthContext } from "../../context/AuthContext";
import { applyAnalysisToProfile } from "../../utils/applyAnalysisToProfile";

const PRIORITY_BADGE = {
  high: "bg-red-50 text-red-700 border border-red-200",
  medium: "bg-cream text-cream-ink border border-mist",
  low: "bg-tint text-navy border border-navy/15",
};

const scoreTone = (v) => {
  if (v >= 75) return { text: "text-navy", bar: "bg-navy", label: "Strong", badge: "bg-tint text-navy border-navy/20" };
  if (v >= 50) return { text: "text-cream-ink", bar: "bg-gold", label: "Fair", badge: "bg-cream text-cream-ink border-mist" };
  return { text: "text-red-700", bar: "bg-red-600", label: "Needs Work", badge: "bg-red-50 text-red-700 border-red-200" };
};

function ScoreRing({ value, label, subtitle }) {
  const pct = Math.max(0, Math.min(100, Math.round(value || 0)));
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct / 100);
  const stroke = pct >= 75 ? "#1E3A5F" : pct >= 50 ? "#8C6D2E" : "#DC2626";
  const tone = scoreTone(pct);

  return (
    <div className="bg-white border border-mist rounded-lg p-6 shadow-card flex items-center gap-5">
      <div className="relative w-24 h-24 shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="#E4E2DA" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums text-ink leading-none">{pct}%</span>
        </div>
      </div>

      <div className="min-w-0 space-y-1.5">
        <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded border ${tone.badge}`}>
          {tone.label}
        </span>
        <h2 className="font-display text-base font-bold text-ink leading-tight">{label}</h2>
        <p className="text-xs text-muted leading-relaxed">{subtitle}</p>
      </div>
    </div>
  );
}

function normalizeAnalysisPayload(raw) {
  if (!raw) return null;
  const d = raw.data || raw;
  const a = raw.analysis || {};

  return {
    atsScore: d.atsScore ?? a.ats_score ?? 0,
    placementProbability: d.placementProbability ?? a.placement_probability ?? 0,
    analysisBasis: d.analysisBasis || a.analysis_basis || "",
    basisType: d.basisType || a.basis_type || "auto_role",
    scoreFormula: d.scoreFormula || a.score_formula || "",
    detectedRole: d.detectedRole || a.detected_role || "",
    roleConfidence: d.roleConfidence ?? a.role_confidence ?? 0,
    roleMatches: (d.roleMatches?.length ? d.roleMatches : a.role_matches) || [],
    matchedSkills: (d.matchedSkills?.length ? d.matchedSkills : a.matched_skills) || [],
    missingSkills: (d.missingSkills?.length ? d.missingSkills : a.missing_skills) || [],
    missingSkillsDetail: (d.missingSkillsDetail?.length ? d.missingSkillsDetail : a.missing_skills_detail) || [],
    scoreBreakdown: Object.keys(d.scoreBreakdown || {}).length ? d.scoreBreakdown : a.score_breakdown || {},
    sectionChecks: (d.sectionChecks?.length ? d.sectionChecks : a.section_checks) || [],
    qualityMetrics: Object.keys(d.qualityMetrics || {}).length ? d.qualityMetrics : a.quality_metrics || {},
    extractedProfile: Object.keys(d.extractedProfile || {}).length ? d.extractedProfile : a.extracted_profile || {},
    strengths: (d.strengths?.length ? d.strengths : a.strengths) || [],
    suggestions: (d.suggestions?.length ? d.suggestions : a.suggestions) || [],
    createdAt: d.createdAt || new Date().toISOString(),
  };
}

export default function Analytics() {
  const location = useLocation();
  const { refreshUser } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applyingProfile, setApplyingProfile] = useState(false);

  const handleApplyToProfile = async () => {
    if (!data?.extractedProfile) return;
    setApplyingProfile(true);
    try {
      await applyAnalysisToProfile({ extractedProfile: data.extractedProfile });
      await refreshUser?.();
      toast.success("Profile updated with extracted resume details!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update your profile.");
    } finally {
      setApplyingProfile(false);
    }
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        if (location.state) {
          if (active) setData(normalizeAnalysisPayload(location.state));
        } else {
          const res = await API.get("/api/resume/latest");
          if (active) setData(normalizeAnalysisPayload(res.data));
        }
      } catch (err) {
        if (err.response?.status === 404) {
          if (active) setData(null);
        } else if (active) {
          setError(err.response?.data?.message || "Could not load your resume analysis.");
        }
      }

      try {
        const histRes = await API.get("/api/resume/history");
        if (active) setHistory(histRes.data?.data || []);
      } catch {
        if (active) setHistory([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [location.state]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-5 animate-pulse">
        <div className="bg-white border border-mist rounded-lg h-24" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-mist rounded-lg h-36" />
          <div className="bg-white border border-mist rounded-lg h-36" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-mist rounded-lg h-72" />
          <div className="bg-white border border-mist rounded-lg h-72" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-mist rounded-lg p-8 text-center space-y-3">
        <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
        <h1 className="text-lg font-bold text-ink">Unable to load analysis</h1>
        <p className="text-sm text-muted">{error}</p>
        <Link
          to="/student/resume"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy text-white text-sm font-medium"
        >
          <UploadCloud className="w-4 h-4" /> Go to Resume Center
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-mist rounded-lg p-10 text-center space-y-4 shadow-card">
        <div className="w-12 h-12 rounded-lg bg-tint text-navy flex items-center justify-center mx-auto">
          <FileText className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">No resume analysis yet</h1>
        <p className="text-sm text-muted leading-relaxed">
          Upload a text-based PDF resume to get a full ML-powered ATS audit, semantic role matching across 7 career tracks, skill-gap priorities, and actionable improvements.
        </p>
        <div className="flex flex-wrap gap-2.5 justify-center pt-2">
          <Link
            to="/student/resume"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-navy text-white text-sm font-semibold hover:bg-midnight transition-colors"
          >
            <UploadCloud className="w-4 h-4" /> Upload &amp; Analyze Resume
          </Link>
          <Link
            to="/student/resume-builder"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-mist text-ink text-sm font-medium hover:bg-paper transition-colors"
          >
            Build a Resume
          </Link>
        </div>
      </div>
    );
  }

  const breakdownEntries = [
    { label: "Keyword & Skill Coverage", value: data.scoreBreakdown?.keyword_match ?? 0 },
    { label: "Semantic Role Fit (ML)", value: data.scoreBreakdown?.semantic_fit ?? 0 },
    { label: "Section Completeness", value: data.scoreBreakdown?.completeness ?? 0 },
    { label: "Impact & Action Verbs", value: data.scoreBreakdown?.impact ?? 0 },
    { label: "ATS Formatting & Length", value: data.scoreBreakdown?.formatting ?? 0 },
  ];

  const missingBarData = (data.missingSkillsDetail?.length
    ? data.missingSkillsDetail
    : (data.missingSkills || []).map((skill) => ({ skill, importance: 65, priority: "medium" }))
  ).map((m) => ({
    skill: m.skill,
    importance: m.importance || 65,
    priority: m.priority || "medium",
    category: m.category || "Skill",
  }));

  const roleChartData = (data.roleMatches || []).slice(0, 6).map((r) => ({
    role: r.role.replace(" Developer", "").replace(" Engineer", ""),
    fullRole: r.role,
    match: Math.round(r.match_percent || 0),
  }));

  const trendData = [...history]
    .reverse()
    .map((item, idx) => ({
      scan: `#${idx + 1}`,
      date: new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      ats: Math.round(item.atsScore || 0),
      placement: Math.round(item.placementProbability || 0),
    }));

  const qm = data.qualityMetrics || {};

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="bg-white border border-mist rounded-lg shadow-card px-5 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
            ML Resume Analytics
          </p>
          <h1 className="font-display text-2xl font-bold text-ink">
            Resume Analysis Report
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted mt-1.5">
            {data.detectedRole && (
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <Target className="w-3.5 h-3.5 text-navy" />
                Best fit: <strong className="text-navy">{data.detectedRole}</strong>
                {data.roleConfidence ? ` (${Math.round(data.roleConfidence)}%)` : ""}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Scanned {new Date(data.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/student/resume"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
          >
            <UploadCloud className="w-4 h-4" /> Scan New PDF
          </Link>
          <Link
            to="/student/resume-builder"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-mist text-ink text-sm font-medium hover:bg-paper transition-colors"
          >
            Edit Resume
          </Link>
        </div>
      </div>

      {/* Scored Against Basis Banner */}
      {(data.analysisBasis || data.scoreFormula) && (
        <div className="bg-tint/60 border border-navy/20 rounded-lg px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-navy">
                Scored Against
              </span>
              <span className="px-2.5 py-0.5 rounded bg-navy text-white text-xs font-semibold">
                {data.analysisBasis || `Auto-detected Role: ${data.detectedRole}`}
              </span>
            </div>
            {data.scoreFormula && (
              <p className="text-xs text-muted">
                <strong>Formula:</strong> {data.scoreFormula}
              </p>
            )}
          </div>
          <Link
            to="/student/resume"
            className="text-xs font-semibold text-navy hover:underline shrink-0"
          >
            Change target role / paste JD →
          </Link>
        </div>
      )}

      {/* Primary Score Rings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ScoreRing
          value={data.atsScore}
          label="ATS Compatibility Score"
          subtitle="Blends trained ML model prediction, keyword coverage, formatting, completeness, and impact."
        />
        <ScoreRing
          value={data.placementProbability}
          label="Placement Readiness"
          subtitle="Combines ML placement probability with semantic role fit, sections, and quantified impact."
        />
      </div>

      {/* Quick Resume Quality Metrics Strip */}
      {Object.keys(qm).length > 0 && (
        <div className="bg-white border border-mist rounded-lg shadow-card grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-mist overflow-hidden">
          <MetricCell label="Word Count" value={qm.word_count ?? "—"} sub={`~${qm.estimated_pages || 1} page(s)`} />
          <MetricCell label="Action Verbs" value={qm.action_verb_count ?? 0} sub="Unique strong verbs" />
          <MetricCell label="Quantified Metrics" value={qm.quantified_metrics ?? 0} sub="Numbers, %, users, ₹/$" />
          <MetricCell
            label="Detected Profiles"
            value={[qm.has_linkedin && "LinkedIn", qm.has_github && "GitHub", qm.has_portfolio && "Portfolio"].filter(Boolean).length}
            sub={[qm.has_linkedin && "LinkedIn", qm.has_github && "GitHub", qm.has_portfolio && "Portfolio"].filter(Boolean).join(", ") || "None linked yet"}
          />
        </div>
      )}

      {/* Extracted Profile Data (1-Click Sync) */}
      {data.extractedProfile &&
        (data.extractedProfile.name ||
          data.extractedProfile.phone ||
          data.extractedProfile.college ||
          data.extractedProfile.branch ||
          data.extractedProfile.cgpa ||
          data.extractedProfile.graduationYear ||
          data.extractedProfile.skills?.length > 0) && (
          <div className="bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-navy" />
                <div>
                  <h2 className="font-display text-base font-bold text-ink">Extracted Profile Details</h2>
                  <p className="text-xs text-muted">Fetched directly from your uploaded resume PDF.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleApplyToProfile}
                disabled={applyingProfile}
                className="px-4 py-2 rounded-md bg-navy text-white text-xs font-semibold hover:bg-midnight transition-colors disabled:opacity-60 shrink-0"
              >
                {applyingProfile ? "Saving…" : "Save to My Profile"}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              {[
                ["Name", data.extractedProfile.name],
                ["Phone", data.extractedProfile.phone],
                ["College", data.extractedProfile.college],
                ["Branch", data.extractedProfile.branch],
                ["Grad Year", data.extractedProfile.graduationYear],
                ["CGPA", data.extractedProfile.cgpa],
              ].map(([label, val]) => (
                <div key={label} className="bg-paper border border-mist rounded-md p-2.5">
                  <p className="text-muted font-medium">{label}</p>
                  <p className="text-ink font-semibold mt-0.5 truncate">{val || "Not found"}</p>
                </div>
              ))}
            </div>

            {data.extractedProfile.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {data.extractedProfile.skills.slice(0, 20).map((sk) => (
                  <span key={sk} className="px-2 py-0.5 rounded bg-cream text-cream-ink text-xs font-medium">
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

      {/* Breakdown + Semantic Role Match */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-navy" />
            <h2 className="font-display text-base font-bold text-ink">Score Breakdown</h2>
          </div>
          <div className="space-y-3.5">
            {breakdownEntries.map((item) => {
              const tone = scoreTone(item.value);
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{item.label}</span>
                    <span className={`font-bold tabular-nums ${tone.text}`}>{item.value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-paper border border-mist/60 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${tone.bar} transition-all duration-500`}
                      style={{ width: `${Math.max(2, item.value)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-navy" />
              <h2 className="font-display text-base font-bold text-ink">Semantic Role Fit (ML)</h2>
            </div>
            <span className="text-xs text-muted">all-MiniLM-L6-v2</span>
          </div>

          {roleChartData.length > 0 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roleChartData} layout="vertical" margin={{ left: 12, right: 18, top: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DA" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#536275" }} />
                  <YAxis type="category" dataKey="role" width={112} tick={{ fontSize: 11, fill: "#132030" }} />
                  <Tooltip
                    formatter={(val) => [`${val}% match`, "Role Fit"]}
                    contentStyle={{ borderRadius: 8, border: "1px solid #E4E2DA", fontSize: 12 }}
                  />
                  <Bar dataKey="match" fill="#1E3A5F" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted py-12 text-center">
              Re-scan your resume to generate semantic role matches across 7 tracks.
            </p>
          )}
        </div>
      </div>

      {/* Matched vs Missing Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-ink">Detected Skills</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-tint text-navy">
              {data.matchedSkills.length} found
            </span>
          </div>
          {data.matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {data.matchedSkills.map((m) => {
                const label = typeof m === "string" ? m : m.skill;
                return (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-tint text-navy text-xs font-medium capitalize"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {label}
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted">
              No target-role skills detected yet. Re-scan after adding a clear Technical Skills section.
            </p>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-ink">Missing Skills (By Importance)</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-cream text-cream-ink">
              {missingBarData.length} gaps
            </span>
          </div>

          {missingBarData.length > 0 ? (
            <div className="space-y-2.5">
              {missingBarData.slice(0, 7).map((m) => (
                <div key={m.skill} className="flex items-center justify-between gap-3 py-1.5 border-b border-mist/70 last:border-0">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink capitalize">{m.skill}</span>
                      <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${PRIORITY_BADGE[m.priority] || PRIORITY_BADGE.medium}`}>
                        {m.priority}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-paper mt-1.5 overflow-hidden max-w-xs">
                      <div className="h-full bg-navy rounded-full" style={{ width: `${m.importance}%` }} />
                    </div>
                  </div>
                  <a
                    href={`https://www.coursera.org/search?query=${encodeURIComponent(m.skill)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline shrink-0"
                  >
                    Learn <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-navy font-medium py-4">
              Great coverage — no major missing skills for this track!
            </p>
          )}
        </div>
      </div>

      {/* Section Checklist + Action Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-navy" />
            <h2 className="font-display text-base font-bold text-ink">Section Audit</h2>
          </div>

          {data.sectionChecks.length > 0 ? (
            <ul className="divide-y divide-mist">
              {data.sectionChecks.map((sec) => (
                <li key={sec.key || sec.label} className="py-2.5 flex items-start gap-2.5">
                  {sec.present ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">{sec.label}</p>
                    <p className="text-xs text-muted mt-0.5">{sec.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">Upload a new PDF scan to inspect section-by-section completeness.</p>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-5">
          {data.strengths.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="font-display text-base font-bold text-ink">What’s already strong</h2>
              <ul className="space-y-1.5">
                {data.strengths.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-sm text-ink/85">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-3 pt-2 border-t border-mist first:border-0 first:pt-0">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-gold" />
              <h2 className="font-display text-base font-bold text-ink">Prioritized Improvements</h2>
            </div>

            {data.suggestions.length > 0 ? (
              <div className="space-y-2.5">
                {data.suggestions.map((s, idx) => (
                  <div key={idx} className="bg-paper border border-mist rounded-md p-3.5 flex items-start gap-3">
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${PRIORITY_BADGE[s.priority] || PRIORITY_BADGE.medium}`}>
                      {s.priority}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-navy uppercase tracking-wider mb-0.5">
                        {s.category}
                      </p>
                      <p className="text-sm text-ink leading-relaxed">{s.tip}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Upload a fresh resume scan to get tailored recommendations.</p>
            )}
          </div>
        </div>
      </div>

      {/* Historical Progress Chart */}
      {trendData.length > 1 && (
        <div className="bg-white border border-mist rounded-lg shadow-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-navy" />
              <h2 className="font-display text-base font-bold text-ink">Progress Across Scans</h2>
            </div>
            <span className="text-xs text-muted">{trendData.length} scans saved</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ left: -12, right: 16, top: 8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DA" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#536275" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#536275" }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E4E2DA", fontSize: 12 }} />
                <Line type="monotone" dataKey="ats" name="ATS Score" stroke="#1E3A5F" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="placement" name="Placement Readiness" stroke="#8C6D2E" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCell({ label, value, sub }) {
  return (
    <div className="p-4 sm:p-5">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="text-2xl font-bold tabular-nums text-ink mt-1">{value}</p>
      <p className="text-xs text-muted mt-0.5 truncate">{sub}</p>
    </div>
  );
}
