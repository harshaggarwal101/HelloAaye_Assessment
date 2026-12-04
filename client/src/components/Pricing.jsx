import { useState } from "react";
import { Check, ArrowRight } from "lucide-react";

const PLANS = [
  {
    name: "Starter",
    monthlyPrice: "₹0",
    annualPrice: "₹0",
    period: "forever",
    description: "Ideal for solo founders and early-stage teams getting organized.",
    button: "Get Started",
    featured: false,
    features: [
      "Up to 500 inquiry records",
      "Lead capture form & reference IDs",
      "Rule-based 0–100 lead scoring",
      "Basic status pipeline & search",
      "CSV data export",
    ],
  },
  {
    name: "Growth",
    monthlyPrice: "₹999",
    annualPrice: "₹799",
    period: "/month",
    description: "Designed for growing B2B sales pods managing active deal flow.",
    button: "Request Growth Plan",
    featured: true,
    features: [
      "Unlimited inquiry records",
      "Drag-and-drop Kanban pipeline",
      "Team assignment & internal notes",
      "Follow-up scheduling & reminders",
      "MongoDB aggregation analytics",
      "Saved views & bulk actions",
    ],
  },
  {
    name: "Enterprise",
    monthlyPrice: "Custom",
    annualPrice: "Custom",
    period: "",
    description: "For multi-region organizations requiring governance and scale.",
    button: "Contact Sales",
    featured: false,
    features: [
      "Everything in Growth",
      "Role-based access (Super Admin / Admin / Rep)",
      "Full administrative audit logs",
      "CSV batch import with duplicate detection",
      "Configurable SMTP email notifications",
      "Dedicated onboarding consultation",
    ],
  },
];

const Pricing = ({ onSelectPlan }) => {
  const [annual, setAnnual] = useState(false);

  const handlePlanClick = (planName) => {
    if (onSelectPlan) {
      onSelectPlan(planName);
    }
    const el = document.getElementById("contact");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="pricing"
      className="border-y border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Pricing
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            Simple, transparent plan tiers.
          </h2>
          <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">
            Start free or connect with our team for Growth and Enterprise
            deployments.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-xs font-medium transition ${
                !annual
                  ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-xs font-medium transition ${
                annual
                  ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              Annual <span className="text-indigo-600 dark:text-indigo-400">(Save 20%)</span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const displayPrice = annual ? plan.annualPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.name}
                className={`flex flex-col rounded-2xl border p-6 transition-all sm:p-8 ${
                  plan.featured
                    ? "border-indigo-600 bg-white shadow-lg shadow-indigo-500/10 dark:border-indigo-500 dark:bg-zinc-900"
                    : "border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                    {plan.name}
                  </h3>
                  {plan.featured && (
                    <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-medium text-white dark:bg-indigo-500">
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    {displayPrice}
                  </span>
                  {plan.period && (
                    <span className="text-sm text-zinc-500 dark:text-zinc-400">
                      {plan.period}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {plan.description}
                </p>

                <button
                  type="button"
                  onClick={() => handlePlanClick(plan.name)}
                  className={`mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition active:scale-[0.98] ${
                    plan.featured
                      ? "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                      : "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  {plan.button}
                  <ArrowRight size={15} />
                </button>

                <ul className="mt-7 flex-1 space-y-3 border-t border-zinc-200 pt-6 text-sm text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        size={16}
                        className="mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Displayed tiers reflect configurable demo plan packages. Submit an
          inquiry below to discuss custom team provisioning.
        </p>
      </div>
    </section>
  );
};

export default Pricing;
