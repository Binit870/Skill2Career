import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import Seo, { SITE_URL } from "../components/Seo";
import { RESOURCES } from "../data/resourcesData";

export default function ResourceDetail() {
  const { slug } = useParams();
  const article = RESOURCES.find((r) => r.slug === slug);

  if (!article) {
    return (
      <div className="max-w-lg mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-ink">Guide not found</h1>
        <Link to="/resources" className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Resources
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-paper min-h-[70vh] px-5 sm:px-6 py-10">
      <Seo
        title={article.title}
        description={article.excerpt}
        path={`/resources/${article.slug}`}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt,
          author: { "@type": "Organization", name: "Skill2Career" },
          publisher: {
            "@type": "Organization",
            name: "Skill2Career",
            url: SITE_URL,
          },
          mainEntityOfPage: `${SITE_URL}/resources/${article.slug}`,
        }}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources" },
          { name: article.title, path: `/resources/${article.slug}` },
        ]}
      />

      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> All guides
        </Link>

        <header className="bg-white border border-mist rounded-lg p-7 sm:p-9 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-2.5 py-0.5 rounded bg-cream text-cream-ink font-medium">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-muted">
              <Clock className="w-3.5 h-3.5" /> {article.readTime}
            </span>
            <span className="text-muted">Updated {article.publishedAt}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-ink leading-tight">
            {article.title}
          </h1>
          <p className="text-sm sm:text-base text-muted leading-relaxed">{article.excerpt}</p>

          {/* Direct AEO Summary Box */}
          <div className="bg-tint/70 border border-navy/15 rounded-md p-4 text-sm text-ink leading-relaxed">
            <span className="font-semibold text-navy block text-xs uppercase tracking-wider mb-1">
              Quick Answer
            </span>
            {article.summaryAnswer}
          </div>
        </header>

        <div className="bg-white border border-mist rounded-lg p-7 sm:p-9 space-y-7">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="font-display text-lg font-bold text-ink">{section.heading}</h2>
              <p className="text-sm text-muted leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="bg-midnight text-white rounded-lg p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold">Put this guide into practice</h2>
            <p className="text-sm text-white/70 mt-1">
              Analyze your resume, test your skills, and discover matched opportunities on Skill2Career.
            </p>
          </div>
          <Link
            to="/signup"
            className="px-5 py-2.5 rounded-md bg-white text-midnight text-sm font-semibold hover:bg-cream transition-colors shrink-0 text-center"
          >
            Get started free
          </Link>
        </div>
      </div>
    </article>
  );
}
