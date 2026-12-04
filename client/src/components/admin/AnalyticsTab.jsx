import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download } from "lucide-react";
import { getAnalyticsOverview } from "../../api/crmApi";
import { exportInquiriesCsv } from "../../api/inquiryApi";
import { getApiErrorMessage } from "../../api/client";
import { DATE_RANGE_OPTIONS } from "../../data/crmConstants";
import { Button } from "../ui/Button";
import { SkeletonCard } from "../ui/Feedback";
import { useToast } from "../../context/ToastContext";

const COLORS = [
  "#4F46E5",
  "#0EA5E9",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#64748B",
];

const AnalyticsTab = ({ onNavigateInquiries }) => {
  const toast = useToast();
  const [dateRange, setDateRange] = useState("30d");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [data, setData] = useState(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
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
      toast.error(getApiErrorMessage(err, "Failed to load analytics."));
    } finally {
      setLoading(false);
    }
  }, [dateRange, dateFrom, dateTo, toast]);

  useEffect(() => {
    if (dateRange === "custom" && !dateFrom && !dateTo) return undefined;
    const t = setTimeout(() => {
      loadAnalytics();
    }, 0);
    return () => clearTimeout(t);
  }, [loadAnalytics, dateRange, dateFrom, dateTo]);

  const handleExportReport = async () => {
    try {
      setExporting(true);
      await exportInquiriesCsv({
        dateRange,
        ...(dateRange === "custom" ? { dateFrom, dateTo } : {}),
      });
      toast.success("Analytics date-range CSV exported.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "CSV export failed."));
    } finally {
      setExporting(false);
    }
  };

  const kpis = data?.kpis || {};
  const charts = data?.charts || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Analytics &amp; Conversion Reports
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Funnel performance, geography, industry, source attribution, and
            response velocity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Analytics date range"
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
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900"
              />
            </>
          )}

          <Button
            variant="outline"
            size="sm"
            loading={exporting}
            onClick={handleExportReport}
          >
            <Download size={14} />
            Export CSV Report
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <>
          {/* Response & Velocity Metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-zinc-500">Conversion Rate</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {kpis.conversionRate ?? 0}%
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {kpis.convertedLeads ?? 0} of {kpis.totalInquiries ?? 0} converted
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-zinc-500">Avg First Response Time</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {kpis.avgResponseHours !== null &&
                kpis.avgResponseHours !== undefined
                  ? `${kpis.avgResponseHours} hrs`
                  : "No responses yet"}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Measured from inquiry to first action
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-zinc-500">Unresponded New Leads</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {kpis.unrespondedLeads ?? 0}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Currently awaiting initial outreach
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs text-zinc-500">Average Lead Score</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {kpis.avgLeadScore ?? 0} / 100
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Deterministic qualification index
              </p>
            </div>
          </div>

          {/* Funnel + Conversion Trend */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Lead Conversion Funnel
              </h3>
              <p className="mb-4 text-xs text-zinc-500">
                Stage counts from New through Converted
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={charts.funnel || []}
                    layout="vertical"
                    margin={{ left: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="stage"
                      width={100}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Leads"
                      fill="#4F46E5"
                      radius={[0, 6, 6, 0]}
                      className="cursor-pointer"
                      onClick={(d) =>
                        d?.stage && onNavigateInquiries({ status: d.stage })
                      }
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Lead Volume &amp; Conversion Trends
              </h3>
              <p className="mb-4 text-xs text-zinc-500">Time-series breakdown</p>
              {(charts.trendsOverTime || []).length === 0 ? (
                <div className="flex h-64 items-center justify-center text-xs text-zinc-400">
                  No trend data in this date range.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={charts.trendsOverTime}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="inquiries"
                        name="Inquiries"
                        stroke="#4F46E5"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="converted"
                        name="Converted"
                        stroke="#10B981"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Industry, Company Size, Source */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="mb-4 text-sm font-semibold">By Industry</h3>
              {(charts.byIndustry || []).length === 0 ? (
                <p className="py-12 text-center text-xs text-zinc-400">No data</p>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.byIndustry}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="value"
                        name="Leads"
                        fill="#0EA5E9"
                        radius={[6, 6, 0, 0]}
                        className="cursor-pointer"
                        onClick={(d) =>
                          d?.name && onNavigateInquiries({ industry: d.name })
                        }
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="mb-4 text-sm font-semibold">By Company Size</h3>
              {(charts.byCompanySize || []).length === 0 ? (
                <p className="py-12 text-center text-xs text-zinc-400">No data</p>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.byCompanySize}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="value"
                        name="Leads"
                        fill="#8B5CF6"
                        radius={[6, 6, 0, 0]}
                        className="cursor-pointer"
                        onClick={(d) =>
                          d?.name && onNavigateInquiries({ companySize: d.name })
                        }
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="mb-4 text-sm font-semibold">Source Attribution</h3>
              {(charts.bySource || []).length === 0 ? (
                <p className="py-12 text-center text-xs text-zinc-400">No data</p>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.bySource}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={38}
                        outerRadius={68}
                        paddingAngle={3}
                        onClick={(d) =>
                          d?.name && onNavigateInquiries({ source: d.name })
                        }
                        className="cursor-pointer"
                      >
                        {charts.bySource.map((s, idx) => (
                          <Cell
                            key={s.name}
                            fill={COLORS[idx % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsTab;
