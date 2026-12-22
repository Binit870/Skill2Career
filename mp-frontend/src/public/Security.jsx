import { ShieldCheck, Lock, Server, Eye } from "lucide-react";
import Seo from "../components/Seo";

const PILLARS = [
  {
    icon: Lock,
    title: "Authentication & password security",
    desc: "Passwords are hashed with bcrypt. Protected routes enforce JWT verification and role-based access control on both student and recruiter APIs.",
  },
  {
    icon: Server,
    title: "Protected ML service architecture",
    desc: "The browser never talks directly to the ML service. All resume parsing, mock interviews, and assessments are proxied through our API with a shared internal key and per-user rate limits.",
  },
  {
    icon: ShieldCheck,
    title: "Server-verified assessments",
    desc: "Assessment answer keys remain stored server-side during active tests so submissions are graded accurately without exposing answers to the browser.",
  },
  {
    icon: Eye,
    title: "Data minimization & account deletion",
    desc: "You can update your profile or permanently delete your account and associated records anytime from Settings.",
  },
];

export default function Security() {
  return (
    <div className="bg-paper min-h-[70vh]">
      <Seo
        title="Security & Trust"
        description="Learn how Skill2Career protects candidate resumes, accounts, assessments, and hiring pipeline data."
        path="/security"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Security & Trust", path: "/security" },
        ]}
      />

      <section className="bg-white border-b border-mist px-5 sm:px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
            Trust Center
          </p>
          <h1 className="font-display text-3xl font-bold text-ink">Security &amp; Data Protection</h1>
          <p className="text-sm text-muted mt-2 max-w-xl">
            Security is built into every layer of Skill2Career — from authentication and file validation to isolated ML scoring.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-5 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-5">
        {PILLARS.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-white border border-mist rounded-lg p-6 space-y-3">
            <span className="w-9 h-9 rounded-md bg-tint text-navy flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </span>
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            <p className="text-sm text-muted leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
