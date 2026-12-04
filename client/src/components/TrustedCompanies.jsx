const SEGMENTS = [
  "B2B SAAS TEAMS",
  "REVENUE OPERATIONS",
  "GROWTH AGENCIES",
  "ENTERPRISE SALES",
  "HIGH-GROWTH STARTUPS",
];

const TrustedCompanies = () => {
  return (
    <section className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Purpose-built for modern B2B go-to-market teams
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-12">
          {SEGMENTS.map((segment) => (
            <span
              key={segment}
              className="text-xs font-semibold tracking-[0.14em] text-zinc-400 dark:text-zinc-500 sm:text-sm"
            >
              {segment}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedCompanies;
