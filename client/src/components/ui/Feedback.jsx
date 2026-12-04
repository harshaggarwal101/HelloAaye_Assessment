import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { Button } from "./Button";

export const EmptyState = ({
  icon: Icon = Inbox,
  title = "No records found",
  description = "Try adjusting your filters or creating a new record.",
  action,
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
      <Icon size={22} />
    </div>
    <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
      {title}
    </h3>
    <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
      {description}
    </p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const SkeletonRow = ({ columns = 6 }) => (
  <tr className="border-b border-zinc-100 dark:border-zinc-800/80">
    {Array.from({ length: columns }).map((_, idx) => (
      <td key={idx} className="px-4 py-4">
        <div className="h-4 w-full max-w-[140px] animate-pulse rounded-md bg-zinc-200/80 dark:bg-zinc-800" />
      </td>
    ))}
  </tr>
);

export const SkeletonCard = () => (
  <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
    <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
    <div className="mt-4 h-8 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
    <div className="mt-3 h-3 w-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/60" />
  </div>
);

export const Pagination = ({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  onLimitChange,
}) => {
  if (total === 0) return null;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t border-zinc-200 px-4 py-3.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          Showing <strong className="text-zinc-900 dark:text-zinc-100">{start}</strong>–
          <strong className="text-zinc-900 dark:text-zinc-100">{end}</strong> of{" "}
          <strong className="text-zinc-900 dark:text-zinc-100">{total}</strong>
        </span>
        {onLimitChange && (
          <select
            aria-label="Rows per page"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-700 outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {[10, 15, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} />
          Prev
        </Button>
        <span className="px-2 tabular-nums">
          Page <strong className="text-zinc-900 dark:text-zinc-100">{page}</strong> of{" "}
          {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={14} />
        </Button>
      </div>
    </div>
  );
};
