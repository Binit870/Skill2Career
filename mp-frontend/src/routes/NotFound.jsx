import { Link } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import Seo from "../components/Seo";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-5 py-16">
      <Seo title="Page Not Found" description="The page you requested could not be found on Skill2Career." noindex />
      <div className="max-w-md w-full text-center bg-white border border-mist rounded-lg p-8 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-2">Error 404</p>
        <h1 className="font-display text-3xl font-bold text-ink mb-2">Page not found</h1>
        <p className="text-sm text-muted mb-7 leading-relaxed">
          The link may be broken or the page may have moved. Head back home or browse open roles.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>
          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-mist text-ink text-sm font-medium hover:bg-paper transition-colors"
          >
            <Search className="w-4 h-4" />
            Browse jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
