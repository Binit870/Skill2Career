import { Link } from "react-router-dom";
import {
  Briefcase,
  Users,
  BarChart3,
  Bell,
  ShieldCheck,
  ArrowRight,
  Check,
} from "lucide-react";
import Seo from "../components/Seo";

const FEATURES = [
  {
    icon: Briefcase,
    title: "Guided job posting",
    desc: "Publish clear listings with required skills, salary bands, experience ranges, and deadlines in under 3 minutes.",
  },
  {
    icon: Users,
    title: "Unified applicant pipeline",
    desc: "Review resumes, cover letters, and profile snapshots in a single view. Filter by status and leave private team notes.",
  },
  {
    icon: Bell,
    title: "Automated notifications",
    desc: "Candidates receive instant in-app and email updates when moved through Reviewed, Shortlisted, Rejected, or Hired.",
  },
  {
    icon: BarChart3,
    title: "Hiring funnel analytics",
    desc: "Track application volume, 30-day trends, hire rate, average time-to-hire, and top-performing job postings.",
  },
  {
    icon: ShieldCheck,
    title: "Company profile branding",
    desc: "Showcase your company description, logo, industry, and open roles inside the public Companies directory.",
  },
];

export default function Employers() {
  return (
    <div className="bg-paper">
      <Seo
        title="For Employers & Recruiters"
        description="Post jobs, review qualified candidates, manage your hiring pipeline, and track funnel analytics with Skill2Career."
        path="/employers"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "For Employers", path: "/employers" },
        ]}
      />

      {/* Hero */}
      <section className="bg-midnight text-white px-5 sm:px-6 py-16 md:py-20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
              Skill2Career for Employers
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              Hire skill-ready candidates without spreadsheet chaos.
            </h1>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
              Give your hiring team a structured, calm applicant pipeline built around real skills,
              fast screening, and clear analytics.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/signup?role=recruiter"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white text-midnight text-sm font-semibold hover:bg-cream transition-colors"
              >
                Create recruiter account <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors"
              >
                View pricing
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/5 border border-white/15 rounded-lg p-6 space-y-3">
            <h2 className="text-sm font-semibold text-white">Included during Beta</h2>
            {[
              "Unlimited active job postings",
              "Full applicant review pipeline & notes",
              "Instant email + in-app status updates",
              "30-day hiring funnel & time-to-hire analytics",
              "Public listing in Jobs & Companies directory",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-white/80">
                <Check className="w-4 h-4 text-cream shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-16">
        <div className="max-w-xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Built for clear hiring decisions
          </h2>
          <p className="text-sm text-muted mt-2">
            Every workflow stays focused on candidate capability and hiring speed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white border border-mist rounded-lg p-6 space-y-3">
              <span className="w-10 h-10 rounded-md bg-tint text-navy flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <h3 className="text-base font-semibold text-ink">{title}</h3>
              <p className="text-sm text-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-cream/60 border-t border-mist px-5 sm:px-6 py-14 text-center">
        <div className="max-w-xl mx-auto space-y-4">
          <h2 className="font-display text-2xl font-bold text-ink">
            Ready to post your next role?
          </h2>
          <p className="text-sm text-muted">
            Set up your company profile and publish your first listing in minutes.
          </p>
          <Link
            to="/signup?role=recruiter"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-navy text-white text-sm font-semibold hover:bg-midnight transition-colors"
          >
            Get started free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
