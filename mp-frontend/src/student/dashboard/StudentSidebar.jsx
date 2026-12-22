import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  ClipboardList,
  Sparkles,
  MessageSquare,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  Bookmark,
  Settings,
} from "lucide-react";
import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";

const NAV_ITEMS = [
  { to: "/student-dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/student/jobs", icon: Briefcase, label: "Find Jobs" },
  { to: "/student/saved-jobs", icon: Bookmark, label: "Saved Jobs" },
  { to: "/student/my-applications", icon: ClipboardList, label: "My Applications" },
  { to: "/student/resume", icon: FileText, label: "Resume Builder" },
  { to: "/student/mock-interview", icon: MessageSquare, label: "Mock Interview" },
  { to: "/student/mock-assessment", icon: Sparkles, label: "Assessments" },
  { to: "/student/analyze", icon: TrendingUp, label: "ATS Analytics" },
  { to: "/student/settings", icon: Settings, label: "Settings" },
];

const linkClass =
  "flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors duration-150 text-muted hover:bg-paper hover:text-ink text-sm font-medium";

const activeClass =
  "!bg-tint !text-navy !font-semibold border-l-2 border-navy rounded-l-none";

function SidebarContent({ collapsed, onMobileClose, handleLogout, isMobile = false }) {
  return (
    <div
      className={`${
        !isMobile && collapsed ? "w-[72px]" : "w-60"
      } h-full bg-white border-r border-mist flex flex-col`}
    >
      <div className="h-16 flex items-center justify-between border-b border-mist px-4 shrink-0">
        <NavLink
          to="/student-dashboard"
          onClick={isMobile ? onMobileClose : undefined}
          className="flex items-center gap-2.5 min-w-0"
        >
          <span className="w-7 h-7 rounded-md bg-navy text-white font-bold text-xs flex items-center justify-center shrink-0">
            S
          </span>
          {(!collapsed || isMobile) && (
            <span className="font-display text-base font-semibold text-ink tracking-tight truncate">
              Skill2Career
            </span>
          )}
        </NavLink>

        {isMobile && (
          <button
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-md hover:bg-paper text-muted"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav aria-label="Student navigation" className="flex-1 flex flex-col gap-0.5 px-2.5 py-4 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={!isMobile && collapsed ? label : undefined}
            onClick={isMobile ? onMobileClose : undefined}
            className={({ isActive }) =>
              `${linkClass} ${isActive ? activeClass : ""} ${!isMobile && collapsed ? "justify-center px-2" : ""}`
            }
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-2.5 border-t border-mist shrink-0">
        <button
          onClick={handleLogout}
          title={!isMobile && collapsed ? "Logout" : undefined}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-md hover:bg-red-50 text-red-700 text-sm font-medium transition-colors ${
            !isMobile && collapsed ? "justify-center px-2" : ""
          }`}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {(!collapsed || isMobile) && <span>Log out</span>}
        </button>
      </div>
    </div>
  );
}

export default function StudentSidebar({ mobileOpen, onMobileClose }) {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024 && window.innerWidth >= 768) {
        setCollapsed(true);
      } else if (window.innerWidth >= 1024) {
        setCollapsed(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <div
        className={`hidden md:flex h-full relative transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-60"
        }`}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-6 bg-white border border-mist rounded-full p-1 shadow-sm hover:bg-paper text-muted hover:text-ink transition-colors z-30"
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        <SidebarContent
          collapsed={collapsed}
          onMobileClose={onMobileClose}
          handleLogout={handleLogout}
        />
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-midnight/40" onClick={onMobileClose} />
          <div className="relative z-10 h-full">
            <SidebarContent
              collapsed={false}
              isMobile
              onMobileClose={onMobileClose}
              handleLogout={handleLogout}
            />
          </div>
        </div>
      )}
    </>
  );
}
