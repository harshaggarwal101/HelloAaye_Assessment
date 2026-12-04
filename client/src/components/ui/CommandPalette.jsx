import { useEffect, useState } from "react";
import { Search, ArrowRight, Command } from "lucide-react";
import { getInquiries } from "../../api/inquiryApi";
import { useDebounce } from "../../hooks/useDebounce";
import { StatusBadge } from "./Badge";

const CommandPaletteInner = ({
  onClose,
  navItems,
  onNavigateTab,
  onSelectInquiry,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const debounced = useDebounce(query, 220);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const trimmed = debounced.trim();
    if (!trimmed) return undefined;
    let active = true;
    Promise.resolve().then(() => {
      if (active) setSearching(true);
    });
    getInquiries({ search: trimmed, limit: 6, archived: "all" })
      .then(({ data }) => {
        if (active) setResults(data.data || []);
      })
      .catch(() => {
        if (active) setResults([]);
      })
      .finally(() => {
        if (active) setSearching(false);
      });
    return () => {
      active = false;
    };
  }, [debounced]);

  const filteredNav = navItems.filter((item) =>
    item.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const visibleResults = debounced.trim() ? results : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Global command search"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <Search size={18} className="text-zinc-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads by name, company, email, phone, or INQ ID..."
            className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
          />
          <kbd className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {query.trim() && (
            <div className="mb-2">
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {searching ? "Searching Leads..." : "Matching Leads"}
              </p>
              {!searching && visibleResults.length === 0 && (
                <p className="px-3 py-2 text-xs text-zinc-500">
                  No matching inquiries found.
                </p>
              )}
              {visibleResults.map((inq) => (
                <button
                  key={inq._id}
                  type="button"
                  onClick={() => {
                    onSelectInquiry?.(inq._id);
                    onClose?.();
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {inq.fullName}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {inq.referenceId}
                      </span>
                    </div>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {inq.companyName} · {inq.email}
                    </p>
                  </div>
                  <StatusBadge status={inq.status} />
                </button>
              ))}
            </div>
          )}

          <div>
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Jump to Workspace
            </p>
            {filteredNav.map((item) => {
              const Icon = item.icon || Command;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigateTab?.(item.id);
                    onClose?.();
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={16} className="text-zinc-400" />
                    {item.label}
                  </span>
                  <ArrowRight size={14} className="text-zinc-400" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CommandPalette = ({ open, ...props }) => {
  if (!open) return null;
  return <CommandPaletteInner {...props} />;
};
