import { Quote } from "lucide-react";

const DEMO_SCENARIOS = [
  {
    quote:
      "Routing inbound form submissions directly into a scored Kanban pipeline eliminated manual spreadsheet copy-pasting for our SDR team.",
    persona: "VP of Sales · B2B SaaS (Demo Scenario)",
    tag: "Pipeline Automation",
  },
  {
    quote:
      "Having duplicate detection and corporate domain scoring immediately surfaces enterprise accounts while keeping private notes strictly internal.",
    persona: "Revenue Operations Lead · FinTech (Demo Scenario)",
    tag: "Lead Qualification",
  },
  {
    quote:
      "Role-based permissions let our sales reps work only their assigned accounts while leadership monitors conversion trends and audit logs.",
    persona: "Head of Growth · Consulting Agency (Demo Scenario)",
    tag: "RBAC & Analytics",
  },
];

const Testimonials = () => {
  return (
    <section
      id="testimonials"
      className="bg-zinc-50/70 py-16 dark:bg-zinc-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Representative Use Cases
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            How revenue teams apply FlowCRM day to day.
          </h2>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            Illustrative workflow scenarios demonstrating how sales, RevOps, and
            growth teams structure inbound lead operations.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {DEMO_SCENARIOS.map((item) => (
            <div
              key={item.tag}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Quote
                    size={20}
                    className="text-indigo-600/60 dark:text-indigo-400/60"
                  />
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {item.tag}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                  “{item.quote}”
                </p>
              </div>
              <p className="mt-6 border-t border-zinc-100 pt-4 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                {item.persona}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
