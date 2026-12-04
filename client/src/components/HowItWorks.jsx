import { Globe, Send, Sparkles, KanbanSquare } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: Globe,
    title: "Visitor Explores Your Offering",
    description:
      "Prospective buyers review your solution, pricing tiers, and security posture directly on the public website.",
  },
  {
    step: "02",
    icon: Send,
    title: "Validated Business Inquiry",
    description:
      "The inquiry form validates contact details, detects country dial codes, captures attribution, and blocks bot spam.",
  },
  {
    step: "03",
    icon: Sparkles,
    title: "Auto-Scored & Logged in CRM",
    description:
      "MongoDB persists the inquiry with a unique reference ID, deterministic 0–100 score, and duplicate warning checks.",
  },
  {
    step: "04",
    icon: KanbanSquare,
    title: "Team Collaborates & Converts",
    description:
      "Sales reps claim or receive leads, log private notes, schedule follow-ups, and advance stages to Converted.",
  },
];

const HowItWorks = () => {
  return (
    <section className="border-y border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-950 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Workflow
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            From first visit to closed deal in four connected steps.
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative flex flex-col rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white dark:bg-indigo-500">
                    <Icon size={18} />
                  </div>
                  <span className="font-mono text-xs font-semibold text-zinc-400">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-zinc-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
