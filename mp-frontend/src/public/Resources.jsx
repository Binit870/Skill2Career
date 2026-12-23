import { Link } from "react-router-dom";
import { ArrowRight, Clock } from "lucide-react";
import Seo from "../components/Seo";
import { RESOURCES } from "../data/resourcesData";

export default function Resources() {
  return (
    <div className="bg-paper min-h-[70vh]">
      <Seo
        title="Career Guides & Hiring Resources"
        description="Practical guides on ATS resumes, mock interview prep, closing skill gaps, and building efficient hiring funnels."
        path="/resources"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources" },
        ]}
      />

      <section className="bg-white border-b border-mist px-5 sm:px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">
            Resources
          </p>
          <h1 className="font-display text-3xl font-bold text-ink">
            Career guides &amp; hiring playbooks
          </h1>
          <p className="text-sm text-muted mt-2 max-w-xl">
            Clear, actionable articles for job seekers preparing for roles and recruiters building structured pipelines.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {RESOURCES.map((article) => (
            <article
              key={article.slug}
              className="bg-white border border-mist rounded-lg p-6 flex flex-col justify-between gap-4 hover:shadow-card-hover transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-cream text-cream-ink font-medium">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted">
                    <Clock className="w-3.5 h-3.5" /> {article.readTime}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-ink leading-snug">
                  {article.title}
                </h2>
                <p className="text-sm text-muted leading-relaxed">{article.excerpt}</p>
              </div>
              <Link
                to={`/resources/${article.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline w-fit"
              >
                Read guide <ArrowRight className="w-4 h-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
