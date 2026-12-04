import { PRIORITY_STYLES, STATUS_STYLES } from "../../data/crmConstants";

export const StatusBadge = ({ status = "New", className = "" }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status] || STATUS_STYLES.New} ${className}`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
    {status}
  </span>
);

export const PriorityBadge = ({ priority = "Medium", score }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums whitespace-nowrap ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium}`}
  >
    {score !== undefined ? `${score} · ${priority}` : priority}
  </span>
);

export const TagBadge = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
    {label}
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove tag ${label}`}
        className="ml-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-100"
      >
        ×
      </button>
    )}
  </span>
);
