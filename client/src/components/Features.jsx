import { Users, Zap, BarChart3, ShieldCheck, ArrowRight } from "lucide-react";
import AnimatedSection from "./AnimatedSection";

const features = [
  {
    icon: Users,
    title: "Customer Management",
    description:
      "Keep every customer interaction, note, and deal organized in one place.",
  },
  {
    icon: Zap,
    title: "Workflow Automation",
    description:
      "Automate repetitive tasks so your team can focus on closing more deals.",
  },
  {
    icon: BarChart3,
    title: "Sales Analytics",
    description:
      "Track revenue, conversions, and team performance with real-time insights.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Security",
    description:
      "Protect your business with secure infrastructure and role-based access.",
  },
];

const Features = () => {
  return (
    <AnimatedSection>
      <section
        id="features"
        className="bg-white py-16 transition-colors duration-300 dark:bg-zinc-950 sm:py-20 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Heading */}
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 sm:text-sm">
              Features
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl lg:text-5xl">
              Everything your sales team needs.
            </h2>

            <p className="mt-5 text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:mt-6 sm:text-lg sm:leading-8">
              Powerful tools to manage customers, automate workflows, and close
              more deals from one intuitive platform.
            </p>
          </div>

          {/* Cards */}
          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-20">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group flex h-full flex-col rounded-3xl border border-zinc-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-900/70 dark:hover:border-zinc-600 sm:p-8"
                >
                  {/* Icon */}
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 transition-colors duration-300 group-hover:bg-zinc-100 dark:border-zinc-600 dark:group-hover:bg-zinc-800">
                    <Icon
                      size={24}
                      className="text-zinc-900 dark:text-zinc-100"
                    />
                  </div>

                  {/* Title */}
                  <h3 className="mt-6 text-xl font-semibold text-zinc-950 dark:text-white sm:mt-8 sm:text-2xl">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-4 flex-grow leading-7 text-zinc-600 dark:text-zinc-400">
                    {feature.description}
                  </p>

                  {/* CTA */}
                  <button className="mt-8 flex items-center gap-2 text-sm font-medium text-zinc-900 transition-colors duration-200 hover:text-black dark:text-zinc-200 dark:hover:text-white">
                    Learn more
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </button>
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
