import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Inbox,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserX,
} from "lucide-react";
import { getAnalyticsOverview } from "../../api/crmApi";
import { getApiErrorMessage } from "../../api/client";
import { DATE_RANGE_OPTIONS } from "../../data/crmConstants";
import { SkeletonCard } from "../ui/Feedback";

const CHART_COLORS = [
  "#4F46E5",
  "#0EA5E9",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#F97316",
  "#F43F5E",
];

const OverviewTab = ({
  onNavigateInquiries,
  onOpenInquiry,
  onNavigateTab,
}) => {
  const [dateRange, setDateRange] = useState("30d");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = {
        dateRange,
        tzOffset: new Date().getTimezoneOffset(),
      };
      if (dateRange === "custom") {
        if (dateFrom) params.dateFrom = dateFrom;
        if (dateTo) params.dateTo = dateTo;
      }
      const res = await getAnalyticsOverview(params);
      setData(res.data.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load dashboard overview."));
    } finally {
      setLoading(false);
    }
  }, [dateRange, dateFrom, dateTo]);

  useEffect(() => {
    if (dateRange === "custom" && !dateFrom && !dateTo) return undefined;
    const t = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(t);
  }, [loadData, dateRange, dateFrom, dateTo]);

  const kpis = data?.kpis || {};
  const charts = data?.charts || {};

  const kpiCards = [
    {
      label: "Total Inquiries",
      value: kpis.totalInquiries ?? 0,
      icon: Inbox,
      sub: `${kpis.uniqueCountries ?? 0} countries · ${kpis.uniqueIndustries ?? 0} industries`,
      accent: "text-indigo-600 dark:text-indigo-400",
      onClick: () => onNavigateInquiries({}),
    },
    {
      label: "New Inquiries",
      value: kpis.newInquiries ?? 0,
      icon: Sparkles,
      accent: "text-sky-600 dark:text-sky-400",
      onClick: () => onNavigateInquiries({ status: "New" }),
    },
    {
      label: "Contacted",
      value: kpis.contactedInquiries ?? 0,
      icon: UserCheck,
      accent: "text-indigo-600 dark:text-indigo-400",
      onClick: () => onNavigateInquiries({ status: "Contacted" }),
    },
    {
      label: "Qualified Leads",
      value: kpis.qualifiedLeads ?? 0,
      icon: TrendingUp,
      accent: "text-violet-600 dark:text-violet-400",
      onClick: () => onNavigateInquiries({ status: "Qualified" }),
    },
    {
      label: "Converted Leads",
      value: kpis.convertedLeads ?? 0,
      icon: CheckCircle2,
      accent: "text-emerald-600 dark:text-emerald-400",
      onClick: () => onNavigateInquiries({ status: "Converted" }),
    },
    {
      label: "Unassigned Leads",
      value: kpis.unassignedLeads ?? 0,
      icon: UserX,
      accent: "text-amber-600 dark:text-amber-400",
      onClick: () => onNavigateInquiries({ assignedTo: "unassigned" }),
    },
    {
      label: "Overdue Follow-ups",
      value: kpis.overdueFollowUps ?? 0,
      icon: AlertTriangle,
      accent:
        (kpis.overdueFollowUps || 0) > 0
          ? "text-rose-600 dark:text-rose-400"
          : "text-zinc-500",
      onClick: () => onNavigateTab("followups"),
    },
    {
      label: "Conversion Rate",
      value: `${kpis.conversionRate ?? 0}%`,
      icon: Clock,
      sub:
        kpis.avgResponseHours !== null && kpis.avgResponseHours !== undefined
          ? `Avg 1st response: ${kpis.avgResponseHours}h`
          : `Avg lead score: ${kpis.avgLeadScore ?? 0}/100`,
      accent: "text-emerald-600 dark:text-emerald-400",
      onClick: () => onNavigateTab("analytics"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Date Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            CRM Overview
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Live pipeline metrics computed from MongoDB records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Overview date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {DATE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {dateRange === "custom" && (
            <>
              <input
                type="date"
                aria-label="From date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900"
              />
              <input
                type="date"
                aria-label="To date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900"
              />
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* KPI Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 text-left transition hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {card.label}
                  </span>
                  <Icon size={17} className={card.accent} />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    {card.value}
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="text-zinc-300 transition group-hover:text-indigo-500 dark:text-zinc-600"
                  />
                </div>
                {card.sub && (
                  <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {card.sub}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Charts Row */}
      {!loading && data && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Inquiry Trends */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Inquiry &amp; Conversion Trends
                </h3>
                <p className="text-xs text-zinc-500">Daily inbound volume vs conversions</p>
              </div>
            </div>
            {(charts.trendsOverTime || []).length === 0 ? (
              <div className="flex h-60 items-center justify-center text-xs text-zinc-400">
                No inquiries recorded in this date window.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.trendsOverTime}>
                    <defs>
                      <linearGradient id="inqGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" opacity={0.4} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="inquiries"
                      name="Inquiries"
                      stroke="#4F46E5"
                      strokeWidth={2}
                      fill="url(#inqGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="converted"
                      name="Converted"
                      stroke="#10B981"
                      strokeWidth={2}
                      fillOpacity={0}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Leads by Status Donut */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Pipeline Distribution
                </h3>
                <p className="text-xs text-zinc-500">Click any slice to filter inquiries</p>
              </div>
            </div>
            {(charts.byStatus || []).length === 0 ? (
              <div className="flex h-60 items-center justify-center text-xs text-zinc-400">
                No status data available.
              </div>
            ) : (
              <div className="grid items-center gap-4 sm:grid-cols-2">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.byStatus}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={3}
                        onClick={(entry) =>
                          entry?.name && onNavigateInquiries({ status: entry.name })
                        }
                        className="cursor-pointer"
                      >
                        {charts.byStatus.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5">
                  {charts.byStatus.map((item, idx) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => onNavigateInquiries({ status: item.name })}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    >
                      <span className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              CHART_COLORS[idx % CHART_COLORS.length],
                          }}
                        />
                        {item.name}
                      </span>
                      <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                        {item.value}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Widgets: Follow-ups & Recent Activity */}
      {!loading && data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock size={17} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Upcoming &amp; Pending Follow-ups
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("followups")}
                className="cursor-pointer text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                View all →
              </button>
            </div>

            {(data.upcomingFollowUps || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-400">
                No pending follow-ups scheduled.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.upcomingFollowUps.map((fu) => {
                  const overdue = new Date(fu.scheduledAt) < new Date();
                  return (
                    <button
                      key={fu._id}
                      type="button"
                      onClick={() =>
                        fu.inquiry?._id && onOpenInquiry(fu.inquiry._id)
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-200/80 p-3 text-left transition hover:border-indigo-300 dark:border-zinc-800"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {fu.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                          {fu.inquiry?.companyName || "Lead"} ·{" "}
                          {fu.assignedTo?.name || "Unassigned"}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          overdue
                            ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                            : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {new Date(fu.scheduledAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Recent CRM Activity
              </h3>
              {(charts.byCountry || []).length > 0 && (
                <span className="text-xs text-zinc-400">
                  Top country: {charts.byCountry[0].name}
                </span>
              )}
            </div>

            {(data.recentActivity || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-400">
                No recent activity recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {data.recentActivity.map((act) => (
                  <div
                    key={act._id}
                    className="flex items-start justify-between gap-3 border-b border-zinc-100 pb-2.5 last:border-none dark:border-zinc-800"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-zinc-800 dark:text-zinc-200">
                        {act.summary}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-400">
                        {act.actorName} ·{" "}
                        {new Date(act.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {act.inquiry && (
                      <button
                        type="button"
                        onClick={() => onOpenInquiry(act.inquiry)}
                        className="shrink-0 cursor-pointer text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Open
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Top Countries Bar Preview */}
      {!loading && (charts.byCountry || []).length > 0 && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Inquiries by Country
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.byCountry}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" opacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="value"
                  name="Inquiries"
                  fill="#4F46E5"
                  radius={[6, 6, 0, 0]}
                  className="cursor-pointer"
                  onClick={(entry) =>
                    entry?.name && onNavigateInquiries({ country: entry.name })
                  }
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewTab;
