const TextAreaField = ({ label, placeholder, error, ...props }) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {label}
      </label>

      <textarea
        rows={5}
        placeholder={placeholder}
        className={`w-full resize-none rounded-xl bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition-all duration-200 placeholder:text-zinc-400 dark:bg-zinc-800 dark:text-white dark:placeholder:text-zinc-500 ${
          error
            ? "border border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:border-red-500 dark:focus:ring-red-900"
            : "border border-zinc-300 focus:border-black focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:focus:border-white dark:focus:ring-zinc-700"
        }`}
        {...props}
      />

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default TextAreaField;
