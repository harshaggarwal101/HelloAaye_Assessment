import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  List,
  Trash2,
} from "lucide-react";
import {
  completeFollowUp,
  deleteFollowUp,
  getFollowUps,
} from "../../api/crmApi";
import { getApiErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/Feedback";

const FollowUpsTab = ({
  teamMembers = [],
  onOpenInquiry,
  refreshSignal = 0,
}) => {
  const { isAdminOrAbove } = useAuth();
  const toast = useToast();

  const [statusFilter, setStatusFilter] = useState("pending");
  const [assignedTo, setAssignedTo] = useState("All");
  const [viewMode, setViewMode] = useState("list"); // list | calendar
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFollowUps = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await getFollowUps({
        status: statusFilter,
        ...(assignedTo !== "All" ? { assignedTo } : {}),
      });
      setItems(data.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load follow-ups."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, assignedTo, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadFollowUps();
    }, 0);
    return () => clearTimeout(t);
  }, [loadFollowUps, refreshSignal]);

  const handleComplete = async (id) => {
    try {
      await completeFollowUp(id);
      toast.success("Follow-up completed.");
      await loadFollowUps();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Action failed."));
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteFollowUp(id);
      toast.success("Follow-up removed.");
      await loadFollowUps();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Delete failed."));
    }
  };

  // Current month calendar cells
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Follow-ups &amp; Reminders
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Track scheduled outreach, overdue reminders, and completed touches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdminOrAbove && (
            <select
              aria-label="Filter follow-ups by rep"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="All">All Reps</option>
              {teamMembers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
                viewMode === "list"
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                  : "text-zinc-500"
              }`}
            >
              <List size={13} />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
                viewMode === "calendar"
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                  : "text-zinc-500"
              }`}
            >
              <Calendar size={13} />
              Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "pending", label: "Pending" },
          { id: "overdue", label: "Overdue" },
          { id: "upcoming", label: "Upcoming" },
          { id: "completed", label: "Completed" },
          { id: "all", label: "All" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-medium transition ${
              statusFilter === tab.id
                ? "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500"
                : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      ) : viewMode === "calendar" ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="mb-4 text-sm font-semibold">
            {now.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </h3>
          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold text-zinc-400">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-2">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-20 rounded-xl bg-zinc-50/40 dark:bg-zinc-950/30" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dayItems = items.filter((fu) => {
                const d = new Date(fu.scheduledAt);
                return (
                  d.getFullYear() === year &&
                  d.getMonth() === month &&
                  d.getDate() === dayNum
                );
              });
              const isToday = dayNum === now.getDate();

              return (
                <div
                  key={dayNum}
                  className={`min-h-24 rounded-xl border p-1.5 text-left ${
                    isToday
                      ? "border-indigo-500 bg-indigo-50/30 dark:bg-indigo-500/5"
                      : "border-zinc-200/80 dark:border-zinc-800"
                  }`}
                >
                  <span className="text-[11px] font-semibold text-zinc-500 tabular-nums">
                    {dayNum}
                  </span>
                  <div className="mt-1 space-y-1">
                    {dayItems.map((fu) => (
                      <button
                        key={fu._id}
                        type="button"
                        onClick={() =>
                          fu.inquiry?._id && onOpenInquiry(fu.inquiry._id)
                        }
                        className="block w-full cursor-pointer truncate rounded bg-indigo-100 px-1.5 py-0.5 text-left text-[10px] font-medium text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200"
                        title={`${fu.title} - ${fu.inquiry?.companyName || ""}`}
                      >
                        {fu.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No follow-ups in this view"
          description="Schedule follow-ups directly from any inquiry's detail drawer."
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((fu) => {
            const overdue =
              fu.status === "pending" && new Date(fu.scheduledAt) < now;
            return (
              <div
                key={fu._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {fu.title}
                    </span>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {fu.type}
                    </span>
                    {fu.status === "completed" ? (
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                        Completed
                      </span>
                    ) : overdue ? (
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                        Overdue
                      </span>
                    ) : (
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                        Upcoming
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Lead:{" "}
                    <button
                      type="button"
                      onClick={() =>
                        fu.inquiry?._id && onOpenInquiry(fu.inquiry._id)
                      }
                      className="cursor-pointer font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {fu.inquiry?.fullName} ({fu.inquiry?.companyName})
                    </button>{" "}
                    · Rep: {fu.assignedTo?.name} · Due:{" "}
                    {new Date(fu.scheduledAt).toLocaleString()}
                  </p>
                  {fu.note && (
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                      {fu.note}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {fu.status === "pending" && (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => handleComplete(fu._id)}
                    >
                      <CheckCircle2 size={14} />
                      Mark Done
                    </Button>
                  )}
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => handleDelete(fu._id)}
                    title="Delete follow-up"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FollowUpsTab;
