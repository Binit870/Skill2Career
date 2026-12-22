import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, MapPin, Briefcase, ChevronLeft, ChevronRight } from "lucide-react";
import Seo from "../components/Seo";
import API from "../utils/api";
import { formatSalaryRange } from "../utils/skillMatch";

const JOB_TYPES = ["All", "Full-Time", "Part-Time", "Internship", "Remote", "Contract"];

export default function PublicJobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const initialType = searchParams.get("jobType") || "All";
  const initialPage = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);

  const [queryInput, setQueryInput] = useState(initialQ);
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const q = searchParams.get("q") || "";
  const jobType = searchParams.get("jobType") || "All";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);

  useEffect(() => {
    setQueryInput(q);
  }, [q]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (jobType && jobType !== "All") params.set("jobType", jobType);
    if (sort) params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "12");

    API.get(`/api/jobs?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setJobs(res.data?.data || []);
        setTotal(res.data?.total ?? (res.data?.data?.length || 0));
        setTotalPages(res.data?.totalPages || 1);
      })
      .catch(() => {
        if (active) setError("Could not load jobs right now. Please try again shortly.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, jobType, sort, page]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "All" || (k === "page" && v === "1")) next.delete(k);
      else next.set(k, String(v));
    });
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateParam({ q: queryInput.trim(), page: "1" });
  };

  return (
    <div className="bg-paper min-h-[70vh]">
      <Seo
        title="Browse Open Jobs & Internships"
        description="Search live full-time, part-time, internship, contract, and remote jobs on Skill2Career. Filter by role, skill, and work type."
        path="/jobs"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Jobs", path: "/jobs" },
        ]}
      />

      {/* Header */}
      <section className="bg-white border-b border-mist px-5 sm:px-6 py-10">
        <div className="max-w-6xl mx-auto space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
              Open Positions
            </p>
            <h1 className="font-display text-3xl font-bold text-ink">
              Find your next opportunity
            </h1>
            <p className="text-sm text-muted mt-1">
              Explore live roles across engineering, product, design, and data.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2.5">
            <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-md bg-paper border border-mist focus-within:border-navy">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search by job title, skill, company, or location"
                aria-label="Search jobs"
                className="w-full text-sm bg-transparent text-ink placeholder:text-muted/70 focus:outline-none"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => updateParam({ sort: e.target.value, page: "1" })}
              aria-label="Sort jobs"
              className="px-3.5 py-2.5 rounded-md bg-white border border-mist text-sm text-ink font-medium"
            >
              <option value="newest">Newest first</option>
              <option value="salary">Highest salary</option>
              <option value="popular">Most popular</option>
            </select>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-navy text-white text-sm font-semibold hover:bg-midnight transition-colors shrink-0"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {JOB_TYPES.map((type) => {
              const active = jobType === type || (!jobType && type === "All");
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => updateParam({ jobType: type, page: "1" })}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    active
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-muted border-mist hover:text-ink hover:border-navy/40"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Listings */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-10 space-y-6">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            {loading ? "Loading jobs…" : `${total} ${total === 1 ? "position" : "positions"} found`}
          </span>
          {(q || jobType !== "All") && (
            <button
              type="button"
              onClick={() => {
                setQueryInput("");
                setSearchParams({});
              }}
              className="text-navy font-semibold hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {error && (
          <div className="bg-white border border-mist rounded-lg p-8 text-center text-sm text-muted">
            {error}
          </div>
        )}

        {!error && loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white border border-mist rounded-lg p-5 h-48 animate-pulse" />
            ))}
          </div>
        )}

        {!error && !loading && jobs.length === 0 && (
          <div className="bg-white border border-mist rounded-lg p-12 text-center space-y-2">
            <Briefcase className="w-7 h-7 text-muted mx-auto" />
            <h2 className="text-base font-semibold text-ink">No matching jobs found</h2>
            <p className="text-sm text-muted">Try broader keywords or remove a filter.</p>
          </div>
        )}

        {!error && !loading && jobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <article
                key={job._id}
                className="bg-white border border-mist rounded-lg p-5 flex flex-col justify-between gap-4 hover:shadow-card-hover hover:border-navy/30 transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-ink leading-snug line-clamp-2">
                        {job.title}
                      </h2>
                      <p className="text-xs text-muted mt-1 truncate">{job.company}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-cream text-cream-ink shrink-0">
                      {job.jobType}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {job.location}
                    </span>
                    {(job.salaryMin || job.salaryMax) && (
                      <span className="tabular-nums font-medium text-ink">
                        {formatSalaryRange(job.salaryMin, job.salaryMax)}
                      </span>
                    )}
                  </div>

                  {job.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {job.skills.slice(0, 4).map((skill) => (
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
                  to={`/jobs/${job._id}`}
                  className="w-full text-center py-2 rounded-md border border-navy text-navy text-xs font-semibold hover:bg-navy hover:text-white transition-colors"
                >
                  View &amp; Apply
                </Link>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParam({ page: String(page - 1) })}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-mist bg-white text-xs font-medium text-ink disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <span className="text-xs text-muted px-2 tabular-nums">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => updateParam({ page: String(page + 1) })}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-mist bg-white text-xs font-medium text-ink disabled:opacity-40"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
