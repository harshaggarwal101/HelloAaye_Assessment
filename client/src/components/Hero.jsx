import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  KanbanSquare,
  BarChart3,
  Clock,
} from "lucide-react";

const Hero = () => {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-zinc-50/70 pb-16 pt-12 dark:bg-zinc-950 sm:pb-24 sm:pt-16 lg:pt-20"
    >
      {/* Subtle architectural background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 mx-auto h-[420px] max-w-5xl bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Sparkles size={14} />
            <span>B2B Lead Capture & Pipeline CRM</span>
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
            Turn inbound business inquiries into{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
              closed revenue
            </span>
            .
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg sm:leading-8">
            FlowCRM unifies high-converting inquiry capture, deterministic lead
            scoring, role-based pipeline management, follow-up scheduling, and
            real-time MongoDB analytics in one cohesive workspace.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => scrollTo("contact")}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] dark:bg-indigo-500 dark:hover:bg-indigo-600 sm:w-auto"
            >
              Book a Product Demo
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => scrollTo("preview")}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 sm:w-auto"
            >
              Inspect CRM Interface
            </button>
          </div>

          {/* Grounded capability strip (no fabricated numbers) */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-indigo-600 dark:text-indigo-400" />
              Rule-based 0–100 lead scoring
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-indigo-600 dark:text-indigo-400" />
              HttpOnly cookie RBAC auth
            </span>
            <span className="inline-flex items-center gap-1.5">
              <KanbanSquare size={14} className="text-indigo-600 dark:text-indigo-400" />
              Interactive drag &amp; drop pipeline
            </span>
          </div>
        </div>

        {/* Hero Product Mockup */}
        <div className="mt-12 rounded-2xl border border-zinc-200/90 bg-white p-3 shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:mt-16 sm:p-5">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                FlowCRM Workspace · Sample Interface Preview
              </span>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              Preview Mode
            </span>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-4">
            {[
              { label: "Pipeline Stages", value: "8 Stages", icon: KanbanSquare, note: "New → Converted" },
              { label: "Lead Scoring", value: "0–100", icon: BarChart3, note: "Explainable factors" },
              { label: "SLA Tracking", value: "Auto-logged", icon: Clock, note: "First response timestamps" },
              { label: "Access Control", value: "3 Roles", icon: ShieldCheck, note: "Super Admin · Admin · Rep" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                    <span className="text-xs font-medium">{item.label}</span>
                    <Icon size={15} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="mt-2 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {item.note}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50 lg:col-span-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Sample Lead Pipeline Columns
                </p>
                <span className="text-xs text-zinc-400">Drag &amp; drop enabled in CRM</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  {
                    stage: "New",
                    badge: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
                    cards: [
                      { name: "Acme SaaS Corp", score: "84 · High", rep: "Unassigned" },
                      { name: "Northstar Ops", score: "62 · Med", rep: "Unassigned" },
                    ],
                  },
                  {
                    stage: "Qualified",
                    badge: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
                    cards: [
                      { name: "Helios FinTech", score: "91 · High", rep: "Alex R." },
                      { name: "Veridian Labs", score: "74 · High", rep: "Maya K." },
                    ],
                  },
                  {
                    stage: "Converted",
                    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
                    cards: [
                      { name: "BluePeak Systems", score: "88 · High", rep: "Alex R." },
                    ],
                  },
                ].map((col) => (
                  <div
                    key={col.stage}
                    className="rounded-xl border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${col.badge}`}>
                        {col.stage}
                      </span>
                      <span className="text-[11px] text-zinc-400 tabular-nums">
                        {col.cards.length}
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {col.cards.map((c) => (
                        <div
                          key={c.name}
                          className="rounded-lg border border-zinc-200/70 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950"
                        >
                          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {c.name}
                          </p>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                            <span>{c.score}</span>
                            <span>{c.rep}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Sample Lead Score Factors
              </p>
              <div className="mt-3 space-y-2.5">
                {[
                  ["Business Email Domain", "+25 pts"],
                  ["Company Size (201–1000)", "+20 pts"],
                  ["Industry Fit (SaaS)", "+15 pts"],
                  ["Message Buying Intent", "+20 pts"],
                  ["Acquisition Source", "+7 pts"],
                ].map(([label, pts]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-lg border border-zinc-200/70 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <span className="text-zinc-700 dark:text-zinc-300">{label}</span>
                    <span className="font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                      {pts}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
