import Seo from "../components/Seo";

export default function Cookies() {
  return (
    <div className="bg-paper min-h-[70vh] px-5 sm:px-6 py-12">
      <Seo
        title="Cookie Policy"
        description="How Skill2Career uses essential browser storage and cookies for authentication and preferences."
        path="/cookies"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Cookie Policy", path: "/cookies" },
        ]}
      />

      <div className="max-w-3xl mx-auto bg-white border border-mist rounded-lg p-7 sm:p-10 space-y-6">
        <header className="border-b border-mist pb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-navy mb-1">Legal</p>
          <h1 className="font-display text-3xl font-bold text-ink">Cookie &amp; Storage Policy</h1>
          <p className="text-xs text-muted mt-2">Last updated: December 2026</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-ink">1. Essential Authentication Storage</h2>
          <p className="text-sm text-muted leading-relaxed">
            Skill2Career stores your signed-in session token and basic profile metadata in browser storage
            solely to keep you authenticated across page reloads and browser tabs. Logging out clears these values immediately.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-ink">2. No Invasive Ad Tracking</h2>
          <p className="text-sm text-muted leading-relaxed">
            We do not sell your personal information or embed third-party behavioral advertising cookies
            inside the student or recruiter dashboards.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-ink">3. Managing Browser Storage</h2>
          <p className="text-sm text-muted leading-relaxed">
            You can clear cookies and site storage at any time via your browser settings. Note that clearing
            authentication storage will sign you out of Skill2Career.
          </p>
        </section>
      </div>
    </div>
  );
}
