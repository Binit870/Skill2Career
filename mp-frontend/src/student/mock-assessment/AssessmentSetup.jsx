import { useState } from "react";
import toast from "react-hot-toast";
import {
  Calculator,
  Brain,
  BookOpen,
  Code2,
  Bot,
  Layout,
  Server,
  Layers,
  Database,
  Cloud,
  ShieldCheck,
  Smartphone,
  CheckSquare,
  Network,
  Palette,
  ClipboardList,
  Users,
  TrendingUp,
  Briefcase,
  Shuffle,
  Play,
  Clock,
  ListOrdered,
  CheckCircle2,
  Zap,
  SlidersHorizontal,
} from "lucide-react";
import API from "../../utils/api.js";

const CATEGORIES = ["All", "Placement Core", "Engineering", "Data & Cloud", "Product & Business"];

const TOPICS = [
  { id: "mixed", cat: "Placement Core", label: "Full Placement Mock", Icon: Shuffle, desc: "Balanced mix across all roles & topics" },
  { id: "aptitude", cat: "Placement Core", label: "Aptitude", Icon: Calculator, desc: "Numbers, percentages, time & work" },
  { id: "reasoning", cat: "Placement Core", label: "Logical Reasoning", Icon: Brain, desc: "Series, patterns, logical deduction" },
  { id: "verbal", cat: "Placement Core", label: "Verbal Ability", Icon: BookOpen, desc: "Grammar, vocabulary, comprehension" },
  { id: "hr_behavioral", cat: "Placement Core", label: "HR & Behavioral", Icon: Users, desc: "STAR answers, teamwork, conflict" },

  { id: "technical", cat: "Engineering", label: "CS Fundamentals", Icon: Code2, desc: "DSA, OS, DBMS, networking" },
  { id: "frontend", cat: "Engineering", label: "Frontend (React/JS)", Icon: Layout, desc: "React hooks, CSS Grid, HTML, JS" },
  { id: "backend", cat: "Engineering", label: "Backend (Node/API)", Icon: Server, desc: "REST, auth, Express, indexing" },
  { id: "fullstack", cat: "Engineering", label: "Full Stack Web", Icon: Layers, desc: "Combined frontend + backend" },
  { id: "mobile", cat: "Engineering", label: "Mobile Dev", Icon: Smartphone, desc: "Android, Kotlin, Flutter, React Native" },
  { id: "qa", cat: "Engineering", label: "QA & Testing", Icon: CheckSquare, desc: "Unit, E2E, Playwright, regression" },
  { id: "system_design", cat: "Engineering", label: "System Design", Icon: Network, desc: "Load balancing, caching, queues" },

  { id: "ml", cat: "Data & Cloud", label: "Machine Learning", Icon: Bot, desc: "ML concepts, algorithms, metrics" },
  { id: "data_science", cat: "Data & Cloud", label: "Data Science & SQL", Icon: Database, desc: "Pandas, SQL, evaluation, stats" },
  { id: "devops", cat: "Data & Cloud", label: "DevOps & Cloud", Icon: Cloud, desc: "Docker, CI/CD, Linux, IaC" },
  { id: "cybersecurity", cat: "Data & Cloud", label: "Cybersecurity", Icon: ShieldCheck, desc: "XSS, SQLi, least privilege" },

  { id: "ui_ux", cat: "Product & Business", label: "UI/UX Design", Icon: Palette, desc: "WCAG, contrast, wireframing" },
  { id: "product", cat: "Product & Business", label: "Product Management", Icon: ClipboardList, desc: "MVP, retention, Agile, KPIs" },
  { id: "business_marketing", cat: "Product & Business", label: "Marketing & Sales", Icon: TrendingUp, desc: "CAC, LTV, SEO, BANT" },
  { id: "finance_core", cat: "Product & Business", label: "Finance & Core Ops", Icon: Briefcase, desc: "Balance sheet, ROI, bottlenecks" },
];

const Q_COUNTS = [5, 10, 15, 20];
const TIME_OPTS = [
  { v: 20, l: "20s" },
  { v: 30, l: "30s" },
  { v: 45, l: "45s" },
  { v: 60, l: "60s" },
];

const SectionCard = ({ children }) => (
  <div className="bg-white rounded-lg border border-mist shadow-card p-5 sm:p-6">
    {children}
  </div>
);

const SectionLabel = ({ step, children, icon: Icon }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className="w-6 h-6 rounded bg-navy flex items-center justify-center text-[11px] font-bold text-white shrink-0">
      {step}
    </div>
    {Icon && <Icon className="w-3.5 h-3.5 text-navy" />}
    <span className="text-[11px] font-bold tracking-widest uppercase text-navy">
      {children}
    </span>
  </div>
);

const SegButton = ({ active, ...props }) => (
  <button
    type="button"
    {...props}
    className={`flex-1 py-2 rounded-md text-xs font-semibold border transition-colors ${
      active
        ? "bg-navy border-navy text-white"
        : "bg-paper border-mist text-muted hover:border-navy/40 hover:text-ink"
    }`}
  />
);

export default function AssessmentSetup({ onReady, setLoading }) {
  const [category, setCategory] = useState("All");
  const [topic, setTopic] = useState("mixed");
  const [numQ, setNumQ] = useState(10);
  const [timePerQ, setTimePerQ] = useState(30);
  const [tfRatio, setTfRatio] = useState(30);

  const visibleTopics =
    category === "All" ? TOPICS : TOPICS.filter((t) => t.cat === category);

  const nTF = Math.round((numQ * tfRatio) / 100);
  const nMCQ = numQ - nTF;
  const estMin = Math.ceil((numQ * timePerQ) / 60);
  const sel = TOPICS.find((t) => t.id === topic);

  const handleStart = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const { data } = await API.post("/api/assessment/generate", {
        topic,
        num_questions: numQ,
        time_per_question: timePerQ,
        tf_ratio: tfRatio / 100,
      });
      onReady({
        sessionId: data.sessionId,
        topic,
        questions: data.questions,
        timePerQuestion: data.time_per_question,
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to generate questions. Please check your connection and try again."
      );
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Hero Banner */}
      <div className="rounded-lg bg-midnight p-6 sm:p-8 text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-md bg-white/10 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-widest uppercase text-white/65">
              Skill Assessments · {TOPICS.length} Tracks
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold leading-tight">
              Mock Assessment Center
            </h1>
          </div>
        </div>
        <p className="text-sm text-white/75 max-w-lg leading-relaxed">
          Choose any technical, data, design, business, HR, or full placement mock track — graded securely server-side with explanations.
        </p>
      </div>

      {/* Topic Selection */}
      <SectionCard>
        <SectionLabel step="1" icon={Zap}>Select Role or Topic</SectionLabel>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                category === cat
                  ? "bg-navy text-white border-navy"
                  : "bg-paper text-muted border-mist hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {visibleTopics.map(({ id, label, Icon, desc }) => {
            const active = topic === id;
            return (
              <button
                type="button"
                key={id}
                onClick={() => setTopic(id)}
                className={`relative text-left rounded-lg p-3.5 transition-all border ${
                  active
                    ? "bg-tint border-navy ring-1 ring-navy/15"
                    : "border-mist bg-paper/50 hover:border-navy/40 hover:bg-white"
                }`}
              >
                {active && (
                  <CheckCircle2 className="w-4 h-4 text-navy absolute top-3 right-3" />
                )}
                <div
                  className={`w-8 h-8 rounded-md mb-2.5 flex items-center justify-center ${
                    active ? "bg-navy text-white" : "bg-white border border-mist text-navy"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-ink mb-0.5 pr-4">{label}</p>
                <p className="text-[11px] text-muted leading-snug">{desc}</p>
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Configure */}
      <SectionCard>
        <SectionLabel step="2" icon={SlidersHorizontal}>Configure Test</SectionLabel>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <ListOrdered className="w-3.5 h-3.5 text-navy" />
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Questions</span>
            </div>
            <div className="flex gap-2">
              {Q_COUNTS.map((n) => (
                <SegButton key={n} active={numQ === n} onClick={() => setNumQ(n)}>
                  {n}
                </SegButton>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <Clock className="w-3.5 h-3.5 text-navy" />
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Time / Question</span>
            </div>
            <div className="flex gap-2">
              {TIME_OPTS.map(({ v, l }) => (
                <SegButton key={v} active={timePerQ === v} onClick={() => setTimePerQ(v)}>
                  {l}
                </SegButton>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Question Mix</span>
            <div className="flex gap-2">
              <span className="text-[11px] font-bold bg-tint text-navy px-2.5 py-0.5 rounded">
                {nMCQ} MCQ
              </span>
              <span className="text-[11px] font-bold bg-cream text-cream-ink px-2.5 py-0.5 rounded">
                {nTF} T/F
              </span>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={10}
            value={tfRatio}
            onChange={(e) => setTfRatio(Number(e.target.value))}
            className="w-full h-1.5 rounded-full cursor-pointer accent-navy"
          />
          <div className="flex justify-between mt-1.5 text-[11px] text-muted">
            <span>All MCQ</span>
            <span>Equal mix</span>
            <span>60% T/F</span>
          </div>
        </div>
      </SectionCard>

      {/* Start Summary */}
      <div className="bg-white rounded-lg border border-navy/25 shadow-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="text-[11px] font-bold tracking-widest uppercase text-navy">
            Ready to Start
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              sel?.label,
              `${nMCQ} MCQ + ${nTF} T/F`,
              `${timePerQ}s / Q`,
              `~${estMin} min`,
            ].map((label) => (
              <span
                key={label}
                className="text-xs font-semibold px-2.5 py-1 rounded bg-paper border border-mist text-ink"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={handleStart}
          className="inline-flex items-center justify-center gap-2 bg-navy hover:bg-midnight text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors shrink-0"
        >
          <Play className="w-3.5 h-3.5" /> Start Assessment
        </button>
      </div>
    </div>
  );
}
