import { useCallback, useEffect, useState } from "react";
import { Activity, Search } from "lucide-react";
import { getActivityLogs } from "../../api/crmApi";
import { getApiErrorMessage } from "../../api/client";
import { useDebounce } from "../../hooks/useDebounce";
import { useToast } from "../../context/ToastContext";
import { EmptyState, Pagination, SkeletonRow } from "../ui/Feedback";

const ActivityLogsTab = ({ onOpenInquiry }) => {
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("All");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 1,
  });

  const debouncedSearch = useDebounce(search, 300);

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await getActivityLogs({
        page,
        limit: 25,
        ...(entityType !== "All" ? { entityType } : {}),
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
      });
      setLogs(data.data || []);
      setPagination(data.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load activity logs."));
    } finally {
      setLoading(false);
    }
  }, [page, entityType, debouncedSearch, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadLogs();
    }, 0);
    return () => clearTimeout(t);
  }, [loadLogs]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Activity &amp; Audit Logs
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Immutable security and CRM event trail across logins, edits, exports,
            and permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search actor or summary..."
              className="rounded-xl border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <select
            aria-label="Filter logs by entity type"
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="All">All Types</option>
            <option value="inquiry">Inquiry</option>
            <option value="note">Note</option>
            <option value="follow_up">Follow-up</option>
            <option value="auth">Authentication</option>
            <option value="user">User Management</option>
            <option value="export">Export</option>
            <option value="import">Import</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
              <tr>
                <th className="px-4 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Actor</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Summary</th>
                <th className="px-4 py-3.5 text-right">Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonRow key={i} columns={5} />
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6">
                    <EmptyState
                      icon={Activity}
                      title="No audit events match"
                      description="Try clearing the search query or switching event types."
                    />
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id}>
                    <td className="px-4 py-3 tabular-nums text-zinc-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {log.actorName}
                      </span>{" "}
                      <span className="text-[11px] text-zinc-400">
                        ({log.actorRole})
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                      {log.summary}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {log.inquiry?._id && (
                        <button
                          type="button"
                          onClick={() => onOpenInquiry(log.inquiry._id)}
                          className="cursor-pointer font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          {log.inquiry.referenceId || "Open"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default ActivityLogsTab;
