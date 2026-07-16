import {
  ArrowRight,
  Sparkles,
  Bell,
  Settings,
  CircleUserRound,
} from "lucide-react";

const Hero = () => {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-white px-4 transition-colors duration-300 dark:bg-zinc-950 sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center py-16 text-center sm:py-20 lg:py-24">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 transition-colors dark:border-zinc-700 dark:text-zinc-300 sm:px-4 sm:py-2 sm:text-sm">
          <Sparkles size={16} />
          <span>Trusted by 500+ growing businesses</span>
        </div>

        {/* Heading */}
        <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-zinc-950 dark:text-white sm:mt-8 sm:text-5xl lg:text-7xl">
          Close more deals.
          <br />
          Build stronger customer relationships.
        </h1>

        {/* Description */}
        <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg sm:leading-8">
          FlowCRM helps your team manage leads, automate repetitive tasks, and
          close more deals—all from one beautifully designed workspace.
        </p>

        {/* CTA */}
        <div className="mt-8 flex w-full max-w-md flex-col gap-4 sm:mt-10 sm:max-w-none sm:flex-row sm:justify-center">
          <button className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:scale-[1.02] hover:bg-zinc-800 active:scale-95 dark:bg-white dark:text-black dark:hover:bg-zinc-200 sm:w-auto">
            Start Free Trial
            <ArrowRight size={18} />
          </button>

          <button className="w-full cursor-pointer rounded-xl border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-900 transition-all duration-200 hover:bg-zinc-100 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-800 sm:w-auto">
            View Live Demo →
          </button>
        </div>

        {/* Dashboard */}
        <div className="mt-16 w-full rounded-3xl border border-zinc-200 bg-white p-4 shadow-lg shadow-zinc-100 transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:mt-20 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-left">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                CRM Dashboard
              </h3>

              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Welcome back! Here's what's happening today.
              </p>
            </div>

            <div className="hidden items-center gap-4 text-zinc-500 dark:text-zinc-400 sm:flex">
              <Bell size={18} />
              <Settings size={18} />
              <CircleUserRound size={22} />
            </div>
          </div>

          {/* KPI */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Revenue", "$84,250", "+18% this month"],
              ["Active Deals", "148", "+12 new today"],
              ["Conversion Rate", "36%", "+4% this week"],
            ].map(([title, value, change], index) => (
              <div
                key={title}
                className={`rounded-2xl border border-zinc-200 p-5 transition-colors dark:border-zinc-800 dark:bg-zinc-950 ${
                  index === 2 ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {title}
                </p>

                <h2 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-white sm:text-3xl">
                  {value}
                </h2>

                <p className="mt-2 text-sm text-green-600">{change}</p>
              </div>
            ))}
          </div>

          {/* Bottom */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Chart */}
            <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
              <h4 className="font-medium text-zinc-900 dark:text-white">
                Sales Overview
              </h4>

              <div className="mt-8 flex h-40 items-end justify-between gap-2 sm:h-48">
                {[35, 60, 45, 90, 75, 110, 140].map((height, index) => (
                  <div
                    key={index}
                    className="w-full rounded-t-lg bg-black dark:bg-white"
                    style={{ height }}
                  />
                ))}
              </div>
            </div>

            {/* Customers */}
            <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
              <h4 className="font-medium text-zinc-900 dark:text-white">
                Recent Customers
              </h4>

              <div className="mt-6 space-y-4">
                {[
                  ["Olivia Parker", "Enterprise", "Active"],
                  ["Liam Wilson", "Startup", "Demo Scheduled"],
                  ["Sophia Lee", "Agency", "Proposal Sent"],
                  ["Noah Brown", "SMB", "Qualified"],
                ].map(([name, company, status]) => (
                  <div
                    key={name}
                    className="flex flex-col items-start gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800 last:border-none sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="text-left">
                      <p className="font-medium text-zinc-900 dark:text-white">
                        {name}
                      </p>

                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {company}
                      </p>
                    </div>

                    <span className="self-start rounded-full bg-zinc-100 px-3 py-1 text-xs dark:bg-zinc-800 dark:text-zinc-300 sm:self-auto">
                      {status}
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
