import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/jobs", label: "Jobs" },
  { to: "/companies", label: "Companies" },
  { to: "/employers", label: "For Employers" },
  { to: "/resources", label: "Resources" },
  { to: "/pricing", label: "Pricing" },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const dashboardPath = user?.role === "recruiter" ? "/recruiter-dashboard" : "/student-dashboard";

  return (
    <nav
      aria-label="Primary navigation"
      className={`w-full sticky top-0 z-50 bg-white/95 backdrop-blur border-b transition-shadow ${
        scrolled ? "border-mist shadow-sm" : "border-mist/80"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-7 h-7 rounded-md bg-navy text-white font-bold text-xs flex items-center justify-center">
            S
          </span>
          <span className="font-display font-semibold text-base tracking-tight text-ink">
            Skill2Career
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.to || pathname.startsWith(`${link.to}/`);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "text-navy bg-tint"
                    : "text-muted hover:text-ink hover:bg-paper"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <Link
              to={dashboardPath}
              className="px-4 py-2 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 rounded-md text-sm font-medium text-ink hover:bg-paper transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="md:hidden p-2 -mr-2 rounded-md hover:bg-paper text-ink transition-colors"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-mist bg-white px-5 py-4 flex flex-col gap-1 shadow-sm">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.to || pathname.startsWith(`${link.to}/`);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active ? "bg-tint text-navy" : "text-muted hover:text-ink hover:bg-paper"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link to="/about" className="px-3 py-2.5 rounded-md text-sm font-medium text-muted hover:text-ink hover:bg-paper">
            About
          </Link>
          <Link to="/contact" className="px-3 py-2.5 rounded-md text-sm font-medium text-muted hover:text-ink hover:bg-paper">
            Contact
          </Link>

          <div className="flex gap-2 pt-3 mt-2 border-t border-mist">
            {user ? (
              <Link
                to={dashboardPath}
                className="flex-1 text-center px-4 py-2.5 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex-1 text-center px-4 py-2.5 rounded-md border border-mist text-ink text-sm font-medium hover:bg-paper transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center px-4 py-2.5 rounded-md bg-navy text-white text-sm font-medium hover:bg-midnight transition-colors"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
