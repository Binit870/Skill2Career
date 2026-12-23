import { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Briefcase,
  ArrowLeft,
  Share2,
  Calendar,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import Seo, { SITE_URL } from "../components/Seo";
import API from "../utils/api";
import { AuthContext } from "../context/AuthContext";
import { formatSalaryRange } from "../utils/skillMatch";

const EMPLOYMENT_TYPE_MAP = {
  "Full-Time": "FULL_TIME",
  "Part-Time": "PART_TIME",
  Internship: "INTERN",
  Contract: "CONTRACTOR",
  Remote: "FULL_TIME",
};

export default function PublicJobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    API.get(`/api/jobs/${id}`)
      .then((res) => {
        if (active) setJob(res.data?.data || null);
      })
      .catch(() => {
        if (active) setError("This job posting could not be found or has been removed.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url).catch(() => {});
      toast.success("Job link copied to clipboard");
    }
  };

  const handleApply = () => {
    if (!user) {
      navigate("/login", { state: { from: "/student/jobs" } });
      return;
    }
    if (user.role === "student") {
      navigate("/student/jobs");
    } else {
      toast("Switch to a job seeker account to apply for positions.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 py-16 animate-pulse space-y-4">
        <div className="h-6 w-32 bg-mist rounded" />
        <div className="h-44 bg-white border border-mist rounded-lg" />
        <div className="h-64 bg-white border border-mist rounded-lg" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-lg mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-ink">Job not found</h1>
        <p className="text-sm text-muted">{error}</p>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-navy text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Browse open jobs
        </Link>
      </div>
    );
  }

  const jobPostingSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.createdAt,
    ...(job.deadline ? { validThrough: job.deadline } : {}),
    employmentType: EMPLOYMENT_TYPE_MAP[job.jobType] || "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.company,
      ...(job.companyWebsite ? { sameAs: job.companyWebsite } : {}),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location,
        addressCountry: "IN",
      },
    },
    ...(job.jobType === "Remote" ? { jobLocationType: "TELECOMMUTE" } : {}),
    ...(job.salaryMin || job.salaryMax
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "INR",
            value: {
              "@type": "QuantitativeValue",
              ...(job.salaryMin ? { minValue: job.salaryMin } : {}),
              ...(job.salaryMax ? { maxValue: job.salaryMax } : {}),
              unitText: "YEAR",
            },
          },
        }
      : {}),
    url: `${SITE_URL}/jobs/${job._id}`,
  };

  return (
    <div className="bg-paper min-h-[70vh] px-5 sm:px-6 py-10">
      <Seo
        title={`${job.title} at ${job.company}`}
        description={`Apply for ${job.title} at ${job.company} (${job.location}). ${job.skills?.slice(0, 5).join(", ")}`}
        path={`/jobs/${job._id}`}
        jsonLd={jobPostingSchema}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Jobs", path: "/jobs" },
          { name: job.title, path: `/jobs/${job._id}` },
        ]}
      />

      <div className="max-w-4xl mx-auto space-y-5">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to all jobs
        </Link>

        {/* Job Header Card */}
        <div className="bg-white border border-mist rounded-lg p-6 sm:p-8 space-y-5 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded bg-cream text-cream-ink text-xs font-medium">
                {job.jobType}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-tight">
                {job.title}
              </h1>
              <p className="text-sm font-medium text-navy">{job.company}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-mist text-ink text-xs font-medium hover:bg-paper transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="px-5 py-2 rounded-md bg-navy text-white text-sm font-semibold hover:bg-midnight transition-colors"
              >
                {user ? "Apply Now" : "Sign in to Apply"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-mist text-xs text-muted">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-navy shrink-0" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-navy shrink-0" />
              <span className="tabular-nums font-medium text-ink">
                {formatSalaryRange(job.salaryMin, job.salaryMax)}
              </span>
            </div>
            {job.deadline && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-navy shrink-0" />
                <span>Apply by {new Date(job.deadline).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-mist rounded-lg p-6 sm:p-7 space-y-6">
            <div>
              <h2 className="font-display text-base font-bold text-ink mb-3">
                Role Description
              </h2>
              <p className="text-sm text-muted leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.skills?.length > 0 && (
              <div>
                <h2 className="font-display text-base font-bold text-ink mb-3">
                  Required Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-tint text-navy text-xs font-medium"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="bg-white border border-mist rounded-lg p-5 space-y-3">
              <h2 className="text-sm font-bold text-ink">About {job.company}</h2>
              <p className="text-xs text-muted leading-relaxed">
                {job.companyDescription ||
                  `Explore open roles and apply directly to the hiring team at ${job.company}.`}
              </p>
              {job.companyWebsite && (
                <a
                  href={job.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:underline"
                >
                  Visit website <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="bg-cream/70 border border-mist rounded-lg p-5 space-y-3">
              <h3 className="text-sm font-bold text-ink">Ready to stand out?</h3>
              <p className="text-xs text-muted leading-relaxed">
                Check your ATS resume score and practice role-specific interview questions before applying.
              </p>
              <Link
                to="/signup?role=student"
                className="block text-center w-full py-2 rounded-md bg-navy text-white text-xs font-semibold hover:bg-midnight transition-colors"
              >
                Create free candidate profile
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
