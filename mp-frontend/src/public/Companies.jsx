import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, MapPin, Briefcase, ExternalLink } from "lucide-react";
import Seo from "../components/Seo";
import API from "../utils/api";

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/api/jobs/companies")
      .then((res) => setCompanies(res.data?.data || []))
      .catch(() => setCompanies([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-paper min-h-[70vh]">
      <Seo
        title="Hiring Companies"
        description="Discover companies actively hiring on Skill2Career. View open roles, locations, and apply directly."
        path="/companies"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Companies", path: "/companies" },
        ]}
      />

      <section className="bg-white border-b border-mist px-5 sm:px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
            Companies Directory
          </p>
          <h1 className="font-display text-3xl font-bold text-ink">
            Companies hiring on Skill2Career
          </h1>
          <p className="text-sm text-muted mt-2 max-w-xl">
            Browse verified employers with active openings and apply directly with your Skill2Career profile.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-mist rounded-lg h-44 animate-pulse" />
            ))}
          </div>
        ) : companies.length === 0 ? (
          <div className="bg-white border border-mist rounded-lg p-12 text-center space-y-3">
            <Building2 className="w-8 h-8 text-muted mx-auto" />
            <h2 className="text-base font-semibold text-ink">No active companies yet</h2>
            <p className="text-sm text-muted">Hiring teams can post their first role in minutes.</p>
            <Link
              to="/signup?role=recruiter"
              className="inline-block px-5 py-2.5 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
            >
              Post a job
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {companies.map((co) => (
              <article
                key={co._id}
                className="bg-white border border-mist rounded-lg p-5 flex flex-col justify-between gap-4 hover:shadow-card-hover transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {co.logo ? (
                        <img
                          src={co.logo}
                          alt={co.name}
                          loading="lazy"
                          className="w-10 h-10 rounded-md object-cover border border-mist shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-md bg-tint text-navy font-bold text-sm flex items-center justify-center shrink-0">
                          {co.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-ink truncate">{co.name}</h2>
                        <p className="text-xs text-muted inline-flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {co.locations?.slice(0, 2).join(", ") || "Multiple locations"}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-cream text-cream-ink text-xs font-semibold tabular-nums shrink-0">
                      {co.openRoles} {co.openRoles === 1 ? "role" : "roles"}
                    </span>
                  </div>

                  {co.description && (
                    <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                      {co.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-mist">
                  <Link
                    to={`/jobs?q=${encodeURIComponent(co.name)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:underline"
                  >
                    <Briefcase className="w-3.5 h-3.5" /> View open roles
                  </Link>
                  {co.website && (
                    <a
                      href={co.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-muted hover:text-navy inline-flex items-center gap-1"
                    >
                      Website <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
