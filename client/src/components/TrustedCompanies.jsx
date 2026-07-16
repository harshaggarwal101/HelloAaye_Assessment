const TrustedCompanies = () => {
  const companies = [
    "STARTUPS",
    "AGENCIES",
    "ENTERPRISES",
    "REMOTE TEAMS",
    "SCALE-UPS",
  ];

  return (
    <section className="border-y border-zinc-200 bg-white transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 sm:text-sm">
          Trusted by modern sales teams worldwide
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-5 sm:gap-x-10 lg:gap-x-12">
          {companies.map((company) => (
            <span
              key={company}
              className="whitespace-nowrap text-base font-semibold tracking-wide text-zinc-400 transition-colors duration-200 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-white sm:text-lg"
            >
              {company}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedCompanies;
