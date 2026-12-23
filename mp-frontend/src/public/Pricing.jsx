import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import Seo from "../components/Seo";

const PLANS = [
  {
    name: "Job Seeker",
    price: "₹0",
    period: "Forever free",
    desc: "Everything students and job seekers need to prepare, apply, and track progress.",
    cta: "Create free account",
    to: "/signup?role=student",
    featured: false,
    features: [
      "ATS-friendly Resume Builder & PDF export",
      "ML Resume Analyzer & skill-gap tips",
      "Voice & text Mock Interviews with history",
      "Timed MCQ & True/False Skill Assessments",
      "Skill-match job discovery & bookmarks",
      "Application status tracking & notifications",
    ],
  },
  {
    name: "Recruiter Starter",
    price: "₹0",
    period: "Free during beta",
    desc: "Ideal for startups, campus recruiters, and growing hiring teams.",
    cta: "Start hiring free",
    to: "/signup?role=recruiter",
    featured: true,
    features: [
      "Post active jobs across all job types",
      "Public listing on Jobs & Companies pages",
      "Structured applicant pipeline & notes",
      "Automated email & in-app candidate updates",
      "Hiring funnel & time-to-hire analytics",
      "Company profile branding",
    ],
  },
  {
    name: "Enterprise / Campus",
    price: "Custom",
    period: "Contact sales",
    desc: "Tailored for universities, placement cells, and high-volume recruiting organizations.",
    cta: "Contact team",
    to: "/contact",
    featured: false,
    features: [
      "Dedicated onboarding & support",
      "Custom campus placement drives",
      "High-volume ML assessment quotas",
      "Priority email & integration assistance",
      "Custom reporting & analytics review",
    ],
  },
];

const PRICING_FAQS = [
  {
    q: "Is Skill2Career free for students?",
    a: "Yes. All candidate features — resume builder, ATS analyzer, mock interviews, assessments, and job applications — are completely free.",
  },
  {
    q: "Are there any hidden fees for posting jobs during beta?",
    a: "No. Recruiters can sign up, publish roles, manage applicants, and view analytics free during our beta phase.",
  },
];

export default function Pricing() {
  return (
    <div className="bg-paper">
      <Seo
        title="Pricing & Plans"
        description="Simple, transparent pricing for Skill2Career. Free for job seekers forever, with recruiter beta plans and custom campus options."
        path="/pricing"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: PRICING_FAQS.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ]}
      />

      <section className="bg-white border-b border-mist px-5 sm:px-6 py-14 text-center">
        <div className="max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-navy">
            Pricing
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            Simple, transparent plans
          </h1>
          <p className="text-sm sm:text-base text-muted">
            Always free for job seekers. Simple hiring tools for recruiters with no surprise fees.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-lg p-7 flex flex-col justify-between gap-6 border ${
                plan.featured
                  ? "bg-white border-navy shadow-card-hover ring-1 ring-navy/10"
                  : "bg-white border-mist shadow-card"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-ink">{plan.name}</h2>
                  {plan.featured && (
                    <span className="px-2 py-0.5 rounded bg-tint text-navy text-xs font-semibold">
                      Popular
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-3xl font-bold tabular-nums text-ink">{plan.price}</span>
                  <span className="text-xs text-muted ml-2">{plan.period}</span>
                </div>
                <p className="text-sm text-muted leading-relaxed">{plan.desc}</p>

                <ul className="space-y-2.5 pt-3 border-t border-mist">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-ink/85">
                      <Check className="w-4 h-4 text-navy shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={plan.to}
                className={`w-full text-center py-2.5 rounded-md text-sm font-semibold transition-colors ${
                  plan.featured
                    ? "bg-navy text-white hover:bg-midnight"
                    : "border border-navy text-navy hover:bg-tint"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto mt-14 space-y-4">
          <h2 className="font-display text-xl font-bold text-ink text-center">
            Pricing FAQ
          </h2>
          <div className="divide-y divide-mist border border-mist rounded-lg bg-white">
            {PRICING_FAQS.map((item) => (
              <div key={item.q} className="p-5">
                <h3 className="text-sm font-semibold text-ink mb-1">{item.q}</h3>
                <p className="text-sm text-muted leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
