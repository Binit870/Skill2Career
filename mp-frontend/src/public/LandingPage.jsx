import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Check,
  ArrowRight,
  FileText,
  MessageSquare,
  ClipboardCheck,
  Briefcase,
  Building2,
  BarChart3,
} from "lucide-react";
import Seo from "../components/Seo";
import API from "../utils/api";
import { formatSalaryRange } from "../utils/skillMatch";

const TRUST_BRANDS = ["CloudMint", "FinStack", "OrbitPay", "Veloce", "Northstar"];

const STEPS = [
  {
    num: "01",
    icon: FileText,
    title: "Build & analyze your resume",
    description:
      "Create an ATS-friendly resume or upload an existing PDF to receive a compatibility score and prioritized skill-gap tips.",
  },
  {
    num: "02",
    icon: MessageSquare,
    title: "Practice & validate skills",
    description:
      "Run voice or text mock interviews and timed technical assessments with instant scored feedback and progress history.",
  },
  {
    num: "03",
    icon: Briefcase,
    title: "Apply & track every stage",
    description:
      "Discover skill-matched roles, apply in one flow, and track your status from Pending through Shortlisted and Hired.",
  },
];

const QUICK_ANSWERS = [
  {
    q: "What is Skill2Career?",
    a: "Skill2Career is a skill-first hiring platform where job seekers build ATS-ready resumes, practice mock interviews and timed assessments, and apply to roles matched to their real capabilities.",
  },
  {
    q: "Is Skill2Career free for job seekers?",
    a: "Yes. Creating an account, building a resume, running ATS scans, practicing mock interviews, taking assessments, and applying to jobs are free for students and job seekers.",
  },
  {
    q: "How do recruiters use Skill2Career?",
    a: "Recruiters post structured job listings, review applicants in a single pipeline with skill-match context, leave notes, trigger instant status notifications, and monitor hiring funnel analytics.",
  },
];

const FALLBACK_JOBS = [
  {
    _id: null,
    title: "Frontend Developer (React)",
    company: "Browse live roles",
    location: "Remote / Hybrid",
    jobType: "Full-Time",
    skills: ["React", "JavaScript", "Tailwind CSS"],
  },
  {
    _id: null,
    title: "Software Engineering Intern",
    company: "Browse live roles",
    location: "Remote",
    jobType: "Internship",
    skills: ["Node.js", "SQL", "Git"],
  },
  {
    _id: null,
    title: "Backend Developer (Node.js)",
    company: "Browse live roles",
    location: "India / Hybrid",
    jobType: "Full-Time",
    skills: ["Node.js", "MongoDB", "REST APIs"],
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  useEffect(() => {
    let active = true;
    API.get("/api/jobs?limit=6&sort=newest")
      .then((res) => {
        if (!active) return;
        const rows = res.data?.data || [];
        setFeaturedJobs(rows.slice(0, 6));
      })
      .catch(() => {
        if (active) setFeaturedJobs([]);
      })
      .finally(() => {
        if (active) setLoadingJobs(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/jobs?q=${encodeURIComponent(q)}` : "/jobs");
  };

  const displayJobs = featuredJobs.length > 0 ? featuredJobs : FALLBACK_JOBS;

  return (
    <div className="bg-paper text-ink">
      <Seo
        title="Turn Your Skills Into Your Next Job"
        description="Skill2Career is a skill-first career platform. Build an ATS-ready resume, practice with AI mock interviews and skill assessments, and get matched to full-time, part-time, internship, and remote jobs."
        path="/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: QUICK_ANSWERS.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />

      {/* ── CLASSIC CENTERED SEARCH HERO ── */}
      <section className="px-5 sm:px-6 py-16 md:py-24 border-b border-mist bg-paper">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-navy">
            Skill-First Career Platform
          </p>
          <h1 className="font-display font-bold text-ink text-3xl sm:text-5xl leading-[1.1] tracking-tight">
            Find jobs that match what you can actually do.
          </h1>
          <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl mx-auto">
            Build an ATS-ready resume, validate your skills with mock interviews and
            timed assessments, and connect directly with hiring teams.
          </p>

          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2 p-1.5 rounded-lg bg-white border border-mist shadow-card"
          >
            <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Job title, skill, or company"
                aria-label="Search jobs by title, skill, or company"
                className="w-full text-sm text-ink placeholder:text-muted/70 bg-transparent focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-navy text-white text-sm font-semibold hover:bg-midnight transition-colors shrink-0"
            >
              Search Jobs
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-navy" /> Free ATS Resume Check
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-navy" /> Voice &amp; Text Mock Interviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-navy" /> Direct Recruiter Pipeline
            </span>
          </div>
        </div>
      </section>

      {/* ── DARK NAVY TRUST BAND ── */}
      <section className="bg-midnight text-white px-5 sm:px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-widest text-white/60">
            Designed for modern hiring teams &amp; job seekers
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm font-semibold text-white/90">
            {TRUST_BRANDS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED OPPORTUNITIES ── */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-14 md:py-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-mist">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">
              Featured Opportunities
            </h2>
            <p className="text-sm text-muted mt-1">
              Open full-time, part-time, remote, and internship roles.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-midnight transition-colors"
          >
            View all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingJobs ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-mist rounded-lg p-5 animate-pulse space-y-3">
                <div className="h-4 w-2/3 bg-mist/70 rounded" />
                <div className="h-3 w-1/3 bg-mist/60 rounded" />
                <div className="h-3 w-1/2 bg-mist/50 rounded" />
                <div className="h-9 w-full bg-mist/50 rounded-md mt-4" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayJobs.map((job, idx) => (
              <article
                key={job._id || idx}
                className="bg-white border border-mist rounded-lg p-5 flex flex-col justify-between gap-4 hover:shadow-card-hover hover:border-navy/25 transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-ink leading-snug line-clamp-2">
                        {job.title}
                      </h3>
                      <p className="text-xs text-muted mt-1 truncate">{job.company}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-cream text-cream-ink shrink-0">
                      {job.jobType || "Full-Time"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {job.location}
                    </span>
                    {job.salaryMin || job.salaryMax ? (
                      <span className="tabular-nums font-medium text-ink/80">
                        {formatSalaryRange(job.salaryMin, job.salaryMax)}
                      </span>
                    ) : null}
                  </div>

                  {Array.isArray(job.skills) && job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded bg-tint text-navy text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  to={job._id ? `/jobs/${job._id}` : "/jobs"}
                  className="w-full text-center py-2 rounded-md border border-navy text-navy text-xs font-semibold hover:bg-navy hover:text-white transition-colors"
                >
                  {job._id ? "View & Apply" : "Explore Jobs"}
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ── HOW IT WORKS BAND (SOFT CREAM) ── */}
      <section className="bg-cream/60 border-y border-mist px-5 sm:px-6 py-14 md:py-16">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1.5">
              How it works
            </p>
            <h2 className="font-display text-2xl font-bold text-ink">
              From skill readiness to offer letter
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(({ num, icon: Icon, title, description }) => (
              <div
                key={num}
                className="bg-white border border-mist rounded-lg p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-md bg-tint text-navy flex items-center justify-center">
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-xs font-bold tabular-nums text-gold">
                    {num}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-ink">{title}</h3>
                <p className="text-sm text-muted leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOR EMPLOYERS CALLOUT ── */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-14 md:py-16">
        <div className="bg-white border border-mist rounded-lg p-7 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-navy">
              For Hiring Teams
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-ink">
              Spend less time screening, more time hiring.
            </h2>
            <p className="text-sm text-muted leading-relaxed max-w-xl">
              Post roles in minutes, manage applicants across a structured pipeline,
              automate email and in-app updates, and track conversion metrics with
              built-in hiring analytics.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/signup?role=recruiter"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
              >
                Post a job free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/employers"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-mist text-ink text-sm font-medium hover:bg-paper transition-colors"
              >
                Learn more
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              { icon: Building2, label: "Company profiles" },
              { icon: ClipboardCheck, label: "Structured pipeline" },
              { icon: BarChart3, label: "Funnel analytics" },
              { icon: Briefcase, label: "Fast job wizard" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="bg-paper border border-mist rounded-md p-4 flex items-center gap-2.5"
              >
                <Icon className="w-4 h-4 text-navy shrink-0" />
                <span className="text-xs font-semibold text-ink">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DIRECT Q&A (AEO / Search Snippet Friendly) ── */}
      <section className="border-t border-mist bg-white px-5 sm:px-6 py-14">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">
                Quick answers
              </h2>
              <p className="text-sm text-muted mt-1">
                Everything you need to know before creating an account.
              </p>
            </div>
            <Link to="/faq" className="text-sm font-semibold text-navy hover:underline">
              View full FAQ →
            </Link>
          </div>
          <div className="divide-y divide-mist border border-mist rounded-lg bg-paper/40">
            {QUICK_ANSWERS.map((item) => (
              <div key={item.q} className="p-5 sm:p-6">
                <h3 className="text-sm font-semibold text-ink mb-1.5">{item.q}</h3>
                <p className="text-sm text-muted leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
