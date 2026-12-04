import {
  Users,
  KanbanSquare,
  BarChart3,
  ShieldCheck,
  BellRing,
  CalendarClock,
  FileSpreadsheet,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import AnimatedSection from "./AnimatedSection";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Transparent Lead Scoring",
    description:
      "Every incoming lead receives a deterministic 0–100 score based on corporate domain, company size, industry fit, buying intent, and source—with full factor explanations.",
    span: "lg:col-span-2",
  },
  {
    icon: KanbanSquare,
    title: "Interactive Kanban Pipeline",
    description:
      "Visualize deals from New to Converted and drag cards across stages with instant backend persistence.",
    span: "",
  },
  {
    icon: Users,
    title: "Lead Assignment & RBAC",
    description:
      "Assign inquiries to specific sales representatives. Super Admins, Admins, and Sales Reps only see what their role authorizes.",
    span: "",
  },
  {
    icon: CalendarClock,
    title: "Follow-ups & SLA Tracking",
    description:
      "Schedule calls, demos, and proposal reviews with overdue reminders and automated first-response time tracking.",
    span: "",
  },
  {
    icon: BarChart3,
    title: "MongoDB Aggregation Analytics",
    description:
      "Analyze conversion funnels, geographic breakdowns, industry segments, and daily trends without pulling raw collections into the browser.",
    span: "lg:col-span-2",
  },
  {
    icon: BellRing,
    title: "Notifications & Audit Trail",
    description:
      "In-app notifications for new leads, assignments, and conversions, backed by an immutable administrative activity log.",
    span: "",
  },
  {
    icon: FileSpreadsheet,
    title: "Safe CSV Export & Import",
    description:
      "Export filtered leads with spreadsheet formula-injection protection or batch-import records with duplicate warnings.",
    span: "",
  },
  {
    icon: ShieldCheck,
    title: "Production Security Posture",
    description:
      "HttpOnly JWT cookies, bcrypt password hashing, rate-limited auth & forms, honeypot traps, and NoSQL sanitization.",
    span: "",
  },
];

const Features = () => {
  const scrollToContact = () => {
    const el = document.getElementById("contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <AnimatedSection>
      <section
        id="features"
        className="bg-zinc-50/70 py-16 dark:bg-zinc-950 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
                Capabilities
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                Everything needed to capture, qualify, and convert B2B demand.
              </h2>
            </div>
            <button
              type="button"
              onClick={scrollToContact}
              className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              Request a live walkthrough
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className={`group flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-indigo-500/40 ${feature.span}`}
                >
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-400">
                      <Icon size={20} />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-zinc-950 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </AnimatedSection>
  );
};

export default Features;
