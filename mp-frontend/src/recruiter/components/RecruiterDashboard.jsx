import { useEffect, useState } from "react";
import API from "../../utils/api";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Users,
  TrendingUp,
  Plus,
  ChevronRight,
  BarChart3,
  Clock,
  AlertCircle,
} from "lucide-react";

const STATUS_STYLE = {
  Shortlisted: "bg-tint text-navy border border-navy/20",
  Hired: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  Rejected: "bg-red-50 text-red-700 border border-red-200",
  Reviewed: "bg-cream text-cream-ink border border-mist",
  Pending: "bg-paper text-muted border border-mist",
};

function DashboardSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-5 animate-pulse">
      <div className="bg-white border border-mist rounded-lg h-24" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-mist rounded-lg h-24" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-mist rounded-lg h-64" />
        <div className="lg:col-span-7 bg-white border border-mist rounded-lg h-64" />
      </div>
    </div>
  );
}

export default function RecruiterDashboard() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [jobsRes, appsRes] = await Promise.all([
          API.get("/api/jobs/recruiter/my-jobs"),
          API.get("/api/applications/recruiter"),
        ]);
        setJobs(jobsRes.data.data || []);
        setApplications(appsRes.data.data || []);
      } catch (err) {
        console.error(err);
        setError("Could not load recruiter data. Please try refreshing.");
      } finally {
        setLoading(false);
      }
    })();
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

  const totalJobs = jobs.length;
  const totalApplications = applications.length;
  const shortlisted = applications.filter((a) => a.status === "Shortlisted").length;
  const reviewed = applications.filter((a) => a.status === "Reviewed").length;
  const pending = applications.filter((a) => a.status === "Pending").length;
  const hired = applications.filter((a) => a.status === "Hired").length;
  const maxStage = Math.max(pending, reviewed, shortlisted, hired, 1);

  const funnel = [
    { label: "Pending Review", count: pending, bar: "bg-muted/50" },
    { label: "Reviewed", count: reviewed, bar: "bg-navy/60" },
    { label: "Shortlisted", count: shortlisted, bar: "bg-navy" },
    { label: "Hired", count: hired, bar: "bg-emerald-700" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* HEADER */}
      <div className="bg-white rounded-lg border border-mist shadow-card px-5 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-navy tracking-widest uppercase mb-1">
            Recruiter Dashboard
          </p>
          <h1 className="font-display text-2xl font-bold text-ink">Hiring Overview</h1>
          <p className="text-sm text-muted mt-0.5">
            Manage open roles, review applicants, and track funnel conversion.
          </p>
        </div>
        <button
          onClick={() => navigate("/recruiter/post-job")}
          className="self-start sm:self-auto inline-flex items-center gap-2 bg-navy hover:bg-midnight text-white text-sm font-medium px-4 py-2.5 rounded-md transition-colors"
        >
          <Plus size={16} />
          Post a Job
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard title="Posted Jobs" value={totalJobs} icon={Briefcase} />
        <StatCard title="Total Applications" value={totalApplications} icon={Users} />
        <StatCard title="Shortlisted" value={shortlisted} icon={TrendingUp} highlight />
        <StatCard title="Pending Review" value={pending} icon={Clock} />
      </div>

      {/* FUNNEL + RECENT APPLICATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-lg border border-mist shadow-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">Hiring Funnel</h2>
            <button
              onClick={() => navigate("/recruiter/analytics")}
              className="text-xs font-semibold text-navy hover:underline inline-flex items-center gap-0.5"
            >
              Full analytics <ChevronRight size={13} />
            </button>
          </div>
          <div className="space-y-3">
            {funnel.map((stage) => (
              <div key={stage.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted">{stage.label}</span>
                  <span className="font-semibold tabular-nums text-ink">{stage.count}</span>
                </div>
                <div className="h-2 rounded-full bg-paper border border-mist/60 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stage.bar}`}
                    style={{ width: `${Math.round((stage.count / maxStage) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-lg border border-mist shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-mist flex justify-between items-center">
            <h2 className="font-display text-base font-semibold text-ink">Recent Applications</h2>
            <button
              onClick={() => navigate("/recruiter/candidates-applications")}
              className="text-xs text-navy font-semibold hover:underline flex items-center gap-0.5"
            >
              View pipeline <ChevronRight size={13} />
            </button>
          </div>

          {applications.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-muted">
              No applications received yet. Post a job to start receiving candidates.
            </div>
          ) : (
            <div className="divide-y divide-mist">
              {applications.slice(0, 5).map((app) => {
                const candidate = app.applicant || app.applicantSnapshot || {};
                return (
                  <button
                    key={app._id}
                    type="button"
                    onClick={() => navigate("/recruiter/candidates-applications")}
                    className="w-full text-left flex items-center justify-between px-5 py-3.5 hover:bg-paper transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-tint text-navy flex items-center justify-center text-xs font-semibold shrink-0">
                        {candidate.name?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">
                          {candidate.name || "Candidate"}
                        </p>
                        <p className="text-xs text-muted truncate">{app.job?.title || "Position"}</p>
                      </div>
                    </div>
                    <span
                      className={`ml-3 shrink-0 text-xs font-medium px-2.5 py-0.5 rounded ${
                        STATUS_STYLE[app.status] || STATUS_STYLE.Pending
                      }`}
                    >
                      {app.status}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div>
        <h2 className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <ActionCard
            title="Manage Jobs"
            desc="Edit, close, or reopen listings"
            icon={Briefcase}
            onClick={() => navigate("/recruiter/my-jobs")}
          />
          <ActionCard
            title="Review Candidates"
            desc="Filter applicants & update status"
            icon={Users}
            onClick={() => navigate("/recruiter/candidates-applications")}
          />
          <ActionCard
            title="Hiring Analytics"
            desc="Funnel rates & time to hire"
            icon={BarChart3}
            onClick={() => navigate("/recruiter/analytics")}
          />
          <ActionCard
            title="Company Profile"
            desc="Update branding & company info"
            icon={TrendingUp}
            onClick={() => navigate("/recruiter/edit-profile")}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, highlight }) {
  return (
    <div
      className={`rounded-lg border shadow-card p-5 flex items-center gap-4 ${
        highlight ? "bg-navy border-midnight text-white" : "bg-white border-mist text-ink"
      }`}
    >
      <div
        className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${
          highlight ? "bg-white/10" : "bg-tint"
        }`}
      >
        <Icon size={18} className={highlight ? "text-white" : "text-navy"} />
      </div>
      <div className="min-w-0">
        <p className={`text-xs font-medium truncate ${highlight ? "text-white/75" : "text-muted"}`}>
          {title}
        </p>
        <p className="text-2xl font-bold tabular-nums leading-tight mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function ActionCard({ title, desc, icon: Icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-white rounded-lg border border-mist shadow-card p-4 hover:shadow-card-hover hover:border-navy/30 transition-all group flex items-center gap-3.5"
    >
      <div className="w-9 h-9 rounded-md bg-tint flex items-center justify-center shrink-0 group-hover:bg-navy transition-colors">
        <Icon size={17} className="text-navy group-hover:text-white transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-ink group-hover:text-navy transition-colors truncate">
          {title}
        </h3>
        <p className="text-xs text-muted mt-0.5 truncate">{desc}</p>
      </div>
      <ChevronRight size={14} className="text-muted group-hover:text-navy shrink-0 transition-colors" />
    </button>
  );
}
