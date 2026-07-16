import { ChevronDown } from "lucide-react";

const SelectField = ({ label, options = [], error, ...props }) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {label}
      </label>

      <div className="relative">
        <select
          className={`w-full appearance-none rounded-xl bg-white px-4 py-3 pr-10 text-sm text-zinc-900 outline-none transition-all duration-200 dark:bg-zinc-800 dark:text-white ${
            error
              ? "border border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:border-red-500 dark:focus:ring-red-900"
              : "border border-zinc-300 focus:border-black focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:focus:border-white dark:focus:ring-zinc-700"
          }`}
          {...props}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
        />
      </div>

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default SelectField;
