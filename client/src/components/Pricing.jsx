import { Check } from "lucide-react";

const plans = [
  {
    name: "Starter",
    price: "₹0",
    description: "Perfect for individuals and small teams.",
    button: "Get Started",
    featured: false,
    features: [
      "Up to 500 contacts",
      "Basic CRM",
      "Sales Dashboard",
      "Email Support",
    ],
  },
  {
    name: "Growth",
    price: "₹999",
    period: "/month",
    description: "Everything you need to scale your sales.",
    button: "Start Free Trial",
    featured: true,
    features: [
      "Unlimited contacts",
      "Workflow automation",
      "Advanced analytics",
      "Priority support",
      "API access",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For large organizations with advanced needs.",
    button: "Contact Sales",
    featured: false,
    features: [
      "Unlimited everything",
      "Dedicated success manager",
      "Single Sign-On",
      "Custom integrations",
      "99.9% uptime SLA",
    ],
  },
];

const Pricing = () => {
  return (
    <section
      id="pricing"
      className="bg-white py-16 transition-colors duration-300 dark:bg-zinc-950 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 sm:text-sm">
            Pricing
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl lg:text-5xl">
            Simple, transparent pricing.
          </h2>

          <p className="mt-5 text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:mt-6 sm:text-lg sm:leading-8">
            Start for free and upgrade as your team grows.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:mt-16 md:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`flex h-full flex-col rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8 ${
                plan.featured
                  ? "border-black bg-white shadow-xl dark:border-white dark:bg-zinc-900"
                  : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900/70"
              }`}
            >
              {plan.featured && (
                <span className="w-fit rounded-full bg-black px-3 py-1 text-xs font-medium text-white dark:bg-white dark:text-black">
                  Most Popular
                </span>
              )}

              {/* Plan */}
              <h3 className="mt-5 text-2xl font-semibold text-zinc-950 dark:text-white">
                {plan.name}
              </h3>

              {/* Price */}
              <div className="mt-5 flex items-end gap-1">
                <span className="text-4xl font-bold text-zinc-950 dark:text-white sm:text-5xl">
                  {plan.price}
                </span>

                {plan.period && (
                  <span className="pb-1 text-zinc-500 dark:text-zinc-400">
                    {plan.period}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="mt-4 leading-7 text-zinc-600 dark:text-zinc-400">
                {plan.description}
              </p>

              {/* Button */}
              <button
                className={`mt-8 w-full cursor-pointer rounded-xl px-6 py-3 font-medium transition-all duration-200 active:scale-95 ${
                  plan.featured
                    ? "bg-black text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                    : "border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-600 dark:text-white dark:hover:bg-zinc-800"
                }`}
              >
                {plan.button}
              </button>

              {/* Features */}
              <div className="mt-8 flex-grow space-y-4">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <Check
                      size={18}
                      className="mt-0.5 shrink-0 text-black dark:text-white"
                    />

                    <span className="text-zinc-700 dark:text-zinc-300">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
