import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Footer() {
  const { user } = useContext(AuthContext);

  const footerColumns = [
    {
      heading: "Job Seekers",
      links: [
        { label: "Browse Jobs", to: "/jobs" },
        { label: "Companies", to: "/companies" },
        { label: "Resume Builder", to: user?.role === "student" ? "/student/resume" : "/signup?role=student" },
        { label: "Mock Interviews", to: user?.role === "student" ? "/student/mock-interview" : "/signup?role=student" },
        { label: "Skill Assessments", to: user?.role === "student" ? "/student/mock-assessment" : "/signup?role=student" },
      ],
    },
    {
      heading: "Employers",
      links: [
        { label: "For Employers", to: "/employers" },
        { label: "Post a Job", to: user?.role === "recruiter" ? "/recruiter/post-job" : "/signup?role=recruiter" },
        { label: "Pricing", to: "/pricing" },
        { label: "Recruiter Dashboard", to: user?.role === "recruiter" ? "/recruiter-dashboard" : "/login" },
      ],
    },
    {
      heading: "Resources",
      links: [
        { label: "Career Guides", to: "/resources" },
        { label: "Features", to: "/features" },
        { label: "How It Works", to: "/how-it-works" },
        { label: "FAQ", to: "/faq" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About", to: "/about" },
        { label: "Contact", to: "/contact" },
        { label: "Security & Trust", to: "/security" },
        { label: "Privacy Policy", to: "/privacy" },
        { label: "Terms of Service", to: "/terms" },
        { label: "Cookie Policy", to: "/cookies" },
      ],
    },
  ];

  return (
    <footer className="bg-midnight text-white/75">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 py-14">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          <div className="col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <span className="w-7 h-7 rounded-md bg-white text-midnight font-bold text-xs flex items-center justify-center">
                S
              </span>
              <span className="font-display font-semibold text-base tracking-tight text-white">
                Skill2Career
              </span>
            </Link>
            <p className="text-sm text-white/65 leading-relaxed max-w-xs mb-5">
              A skill-first career platform helping candidates prove what they can do
              and helping recruiters hire with clarity.
            </p>
            <a
              href="mailto:support@skill2career.com"
              className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-white transition-colors"
            >
              <Mail className="w-4 h-4" />
              support@skill2career.com
            </a>
          </div>

          {footerColumns.map((col) => (
            <div key={col.heading}>
              <h3 className="text-white/45 text-xs font-semibold uppercase tracking-wider mb-3.5">
                {col.heading}
              </h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-white/70 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <span>© {new Date().getFullYear()} Skill2Career. All rights reserved.</span>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link to="/security" className="hover:text-white transition-colors">Security</Link>
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/cookies" className="hover:text-white transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
