import { useEffect, useState } from "react";
import { TrendingUp, BarChart3, Briefcase, Send, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../../utils/api";
import JobDetails from "../jobs/JobDetails";
import Button from "./components/Button";
import Stat from "./components/Stat";
import SkillsOverview from "./components/SkillsOverview";
import RecommendedJobs from "./components/RecommendedJobs";
import PlacementScore from "./components/PlacementScore";
import { computeSkillMatch, normalizeSkill } from "../../utils/skillMatch";

function DashboardSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-5 animate-pulse">
      <div className="bg-white border border-mist rounded-lg p-6 h-24" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-mist rounded-lg p-5 h-24" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-mist rounded-lg h-72" />
        <div className="bg-white border border-mist rounded-lg h-72" />
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState(null);
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profile, jobsRes, appRes, analysisRes] = await Promise.all([
          API.get("/api/profile"),
          API.get("/api/jobs").catch(() => ({ data: { data: [] } })),
          API.get("/api/applications/my").catch(() => ({ data: { data: [] } })),
          API.get("/api/resume/latest").catch(() => ({ data: { data: null } })),
        ]);
        setUser(profile.data);
        setJobs(jobsRes.data.data || []);
        setApplications(appRes.data.data || []);
        setAnalysis(analysisRes.data.data);
      } catch (err) {
        console.error("Fetch error:", err.response?.data || err.message);
        setError("Could not load your dashboard right now. Please refresh.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-mist rounded-lg p-8 text-center space-y-3">
        <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
        <p className="text-sm font-medium text-ink">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const placementProbability = analysis?.placementProbability || 0;
  const missingSkills = analysis?.missingSkills || [];
  const matchedSkills = (user?.skills || []).map((s) => s.toLowerCase().trim());
  const normalizedUserSkills = matchedSkills.map(normalizeSkill);

  const matchedJobs = jobs
    .map((job) => {
      const { matched, missing, percent } = computeSkillMatch(job.skills, user?.skills);
      return {
        ...job,
        matchScore: matched.length,
        missingCount: missing.length,
        matchPercent: percent,
      };
    })
    .filter((job) => job.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* HEADER */}
      <div className="bg-white rounded-lg border border-mist shadow-card px-5 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-navy tracking-widest uppercase mb-1">
            Student Dashboard
          </p>
          <h1 className="font-display text-2xl font-bold text-ink leading-tight">
            Welcome back, {user?.name || "Student"}
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Track your resume readiness, applications, and matched jobs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button onClick={() => navigate("/student/analyze")}>
            Analyze Resume
          </Button>
          <button
            onClick={() => navigate("/student/edit-profile")}
            className="px-4 py-2 rounded-md border border-mist text-ink text-sm font-medium hover:bg-paper transition-colors"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Stat title="Placement Probability" value={`${placementProbability}%`} icon={TrendingUp} accent="pine" />
        <Stat title="Applications Sent" value={applications.length} icon={Send} accent="pine" />
        <Stat title="ATS Score" value={`${analysis?.atsScore || 0}%`} icon={BarChart3} accent="gold" />
        <Stat title="Open Positions" value={jobs.length} icon={Briefcase} accent="pine" />
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="lg:col-span-2 space-y-5">
          <SkillsOverview matchedSkills={matchedSkills} missingSkills={missingSkills} />
          <RecommendedJobs matchedJobs={matchedJobs} onSelectJob={setSelectedJob} />
        </div>

        <PlacementScore
          placementProbability={placementProbability}
          analysis={analysis}
          jobs={jobs}
          normalizedUserSkills={normalizedUserSkills}
          normalize={normalizeSkill}
        />
      </div>

      {selectedJob && (
        <JobDetails job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}
    </div>
  );
}
