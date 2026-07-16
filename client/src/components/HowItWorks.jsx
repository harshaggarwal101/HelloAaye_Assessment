import { UserPlus, KanbanSquare, Handshake } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "Capture Leads",
    description:
      "Collect leads from forms, emails, and campaigns into one central place.",
  },
  {
    icon: KanbanSquare,
    title: "Manage Your Pipeline",
    description: "Track every opportunity from first contact to closed deal.",
  },
  {
    icon: Handshake,
    title: "Close More Deals",
    description:
      "Collaborate with your team and convert opportunities into loyal customers.",
  },
];

const HowItWorks = () => {
  return (
    <section className="border-y border-zinc-200 bg-zinc-50 py-16 transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-900 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 sm:text-sm">
            How It Works
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl lg:text-5xl">
            Three simple steps.
          </h2>

          <p className="mt-5 text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:mt-6 sm:text-lg sm:leading-8">
            From capturing leads to closing deals, FlowCRM helps your sales team
            stay organized every step of the way.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:mt-16 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.title}
                className="group flex h-full flex-col rounded-3xl border border-zinc-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-900/70 dark:hover:border-zinc-600 sm:p-8"
              >
                {/* Icon */}
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 transition-colors duration-300 group-hover:bg-zinc-100 dark:border-zinc-600 dark:group-hover:bg-zinc-800 sm:mb-8 sm:h-14 sm:w-14">
                  <Icon
                    size={24}
                    className="text-zinc-900 dark:text-zinc-100 sm:h-7 sm:w-7"
                  />
                </div>

                {/* Step */}
                <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Step {index + 1}
                </span>

                {/* Title */}
                <h3 className="mt-3 text-xl font-semibold text-zinc-950 dark:text-white sm:text-2xl">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="mt-4 flex-grow leading-7 text-zinc-600 dark:text-zinc-400">
                  {step.description}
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
