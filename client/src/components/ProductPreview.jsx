import { useState } from "react";
import {
  BarChart3,
  FileText,
  KanbanSquare,
  CalendarClock,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

const TABS = [
  {
    id: "pipeline",
    label: "Inquiry & Pipeline",
    icon: KanbanSquare,
    title: "Track every inbound lead across 8 structured stages",
    description:
      "Move opportunities from New through Contacted, Qualified, Proposal Sent, Negotiation, and Converted with persistent backend validation and automatic timeline logging.",
  },
  {
    id: "record",
    label: "CRM Lead Record",
    icon: FileText,
    title: "360° context with internal notes, follow-ups, and duplicate checks",
    description:
      "Inspect full contact metadata, transparent score factors, duplicate warnings, private internal notes, and scheduled follow-ups without leaving the workspace.",
  },
  {
    id: "analytics",
    label: "MongoDB Analytics",
    icon: BarChart3,
    title: "Live aggregation charts across time, geography, and funnel stages",
    description:
      "Filter KPIs by Today, 7d, 30d, 90d, This Year, or Custom ranges. Every chart in the CRM is powered directly by MongoDB aggregation pipelines.",
  },
];

const ProductPreview = () => {
  const [activeTab, setActiveTab] = useState("pipeline");
  const current = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <section
      id="preview"
      className="border-y border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
              Product Preview
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              Built for real revenue operations, not static spreadsheets.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="CRM interface previews"
            className="inline-flex flex-wrap gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                    selected
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-8 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/50 lg:grid-cols-12 lg:p-8">
          <div className="flex flex-col justify-center lg:col-span-5">
            <span className="w-fit rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              Interactive Preview · Sample Data
            </span>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
              {current.title}
            </h3>
            <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400 sm:text-base">
              {current.description}
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400" />
                Server-side pagination, search, and multi-facet filtering
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400" />
                Role-scoped visibility for Super Admins, Admins, and Sales Reps
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400" />
                Formula-safe CSV exports and full audit trails
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 lg:col-span-7">
            {activeTab === "pipeline" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Recent Inbound Inquiries
                  </span>
                  <span className="text-xs text-zinc-500">Sorted by Lead Score</span>
                </div>
                {[
                  {
                    ref: "INQ-261204-A8K2",
                    company: "Helios FinTech",
                    contact: "Ananya Verma · India",
                    status: "Qualified",
                    score: "91",
                  },
                  {
                    ref: "INQ-261204-C4P9",
                    company: "Northstar Logistics",
                    contact: "Daniel Brooks · United States",
                    status: "Proposal Sent",
                    score: "82",
                  },
                  {
                    ref: "INQ-261204-R7M1",
                    company: "Kestrel Retail",
                    contact: "Elena Rossi · United Kingdom",
                    status: "New",
                    score: "68",
                  },
                ].map((row) => (
                  <div
                    key={row.ref}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/80 p-3.5 dark:border-zinc-800"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                          {row.company}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {row.ref}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {row.contact}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 tabular-nums dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                        Score {row.score}
                      </span>
                      <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                        {row.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "record" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                      Helios FinTech · INQ-261204-A8K2
                    </p>
                    <p className="text-xs text-zinc-500">
                      Assigned to Alex Rivera · Tags: Enterprise, High Priority
                    </p>
                  </div>
                  <ShieldCheck size={18} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Internal Team Note (Private)
                  </p>
                  <p className="mt-1.5 text-sm text-zinc-700 dark:text-zinc-300">
                    Completed discovery call. Evaluating 50 seats with role-based permissions and CSV reporting.
                  </p>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-500/20 dark:bg-amber-500/10">
                  <div className="flex items-center gap-2.5">
                    <CalendarClock size={18} className="text-amber-600 dark:text-amber-400" />
                    <div>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        Follow-up: Proposal Review Call
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Scheduled for tomorrow · 11:00 AM
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-amber-700 shadow-2xs dark:bg-zinc-900 dark:text-amber-300">
                    Pending
                  </span>
                </div>
              </div>
            )}

            {activeTab === "analytics" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Sample Funnel &amp; Geography Breakdown
                  </span>
                  <span className="text-xs text-zinc-500">Last 30 days</span>
                </div>
                <div className="space-y-2.5">
                  {[
                    ["New Inquiries", "100%", "w-full bg-sky-500"],
                    ["Contacted", "78%", "w-4/5 bg-indigo-500"],
                    ["Qualified", "54%", "w-3/5 bg-violet-500"],
                    ["Proposal Sent", "38%", "w-2/5 bg-amber-500"],
                    ["Converted", "24%", "w-1/4 bg-emerald-500"],
                  ].map(([stage, pct, bar]) => (
                    <div key={stage} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {stage}
                        </span>
                        <span className="tabular-nums text-zinc-500">{pct}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div className={`h-full rounded-full ${bar}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductPreview;
