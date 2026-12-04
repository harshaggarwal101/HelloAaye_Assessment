import { Briefcase, Layers, Megaphone, Building2 } from "lucide-react";

const USE_CASES = [
  {
    icon: Briefcase,
    team: "B2B Sales Teams",
    headline: "Eliminate manual lead triage",
    points: [
      "Filter by lead score, country, and company size in one click",
      "Track follow-up due dates and mark call outcomes",
      "Keep private qualification notes away from public payloads",
    ],
  },
  {
    icon: Layers,
    team: "SaaS Companies",
    headline: "Connect marketing forms to pipeline",
    points: [
      "Capture UTM/referral source automatically on submission",
      "Surface corporate email domains with higher lead scores",
      "Monitor conversion funnel drop-offs across 8 stages",
    ],
  },
  {
    icon: Megaphone,
    team: "Marketing & Growth",
    headline: "Measure inquiry quality by channel",
    points: [
      "Break down inbound volume by source, industry, and region",
      "Detect duplicate submissions before routing to reps",
      "Export filtered segments safely to CSV for campaign reporting",
    ],
  },
  {
    icon: Building2,
    team: "Enterprise RevOps",
    headline: "Enforce governance and auditability",
    points: [
      "Separate Super Admin, Admin, and Sales Rep permissions",
      "Audit every login, status change, assignment, and export",
      "Soft-archive stale inquiries with full restore capability",
    ],
  },
];

const Solutions = () => {
  return (
    <section
      id="solutions"
      className="bg-zinc-50/70 py-16 dark:bg-zinc-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Solutions
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            Designed for every team touching inbound revenue.
          </h2>
          <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
            Whether you are an early-stage sales pod or a multi-rep revenue
            organization, FlowCRM adapts to your operating cadence.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {USE_CASES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.team}
                className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-8"
              >
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-indigo-600 dark:bg-zinc-800 dark:text-indigo-400">
                    <Icon size={19} />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {item.team}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold text-zinc-950 dark:text-white">
                  {item.headline}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Solutions;
