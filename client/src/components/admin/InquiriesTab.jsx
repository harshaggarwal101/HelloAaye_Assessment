import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  BookmarkPlus,
  Download,
  Eye,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  bulkActionInquiries,
  exportInquiriesCsv,
  getInquiries,
} from "../../api/inquiryApi";
import {
  createSavedView,
  deleteSavedView,
  getSavedViews,
} from "../../api/crmApi";
import { getApiErrorMessage } from "../../api/client";
import {
  COMPANY_SIZES,
  INDUSTRIES,
  INQUIRY_SOURCES,
  LEAD_STATUSES,
  SORT_OPTIONS,
} from "../../data/crmConstants";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useDebounce } from "../../hooks/useDebounce";
import { Button } from "../ui/Button";
import { PriorityBadge, StatusBadge } from "../ui/Badge";
import { ConfirmDialog, Modal } from "../ui/Modal";
import { EmptyState, Pagination, SkeletonRow } from "../ui/Feedback";
import CsvImportModal from "./CsvImportModal";

const DEFAULT_FILTERS = {
  search: "",
  status: "All",
  country: "All",
  industry: "All",
  companySize: "All",
  assignedTo: "All",
  source: "All",
  priority: "All",
  tag: "All",
  archived: false,
};

const InquiriesTab = ({
  initialFilters = {},
  teamMembers = [],
  onOpenInquiry,
  refreshSignal = 0,
}) => {
  const { user, isSuperAdmin, isAdminOrAbove } = useAuth();
  const toast = useToast();

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });
  const [sortBy, setSortBy] = useState(
    user?.preferences?.defaultSort || "newest",
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(user?.preferences?.pageSize || 15);

  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [facets, setFacets] = useState({
    countries: [],
    industries: [],
    companySizes: [],
    tags: [],
  });
  const [loading, setLoading] = useState(true);

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // Saved Views
  const [savedViews, setSavedViews] = useState([]);
  const [saveViewOpen, setSaveViewOpen] = useState(false);
  const [viewName, setViewName] = useState("");

  const debouncedSearch = useDebounce(filters.search, 300);

  const buildQueryParams = useCallback(() => {
    return {
      page,
      limit,
      sortBy,
      archived: filters.archived ? "true" : "false",
      ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
      ...(filters.status !== "All" ? { status: filters.status } : {}),
      ...(filters.country !== "All" ? { country: filters.country } : {}),
      ...(filters.industry !== "All" ? { industry: filters.industry } : {}),
      ...(filters.companySize !== "All"
        ? { companySize: filters.companySize }
        : {}),
      ...(filters.assignedTo !== "All"
        ? { assignedTo: filters.assignedTo }
        : {}),
      ...(filters.source !== "All" ? { source: filters.source } : {}),
      ...(filters.priority !== "All" ? { priority: filters.priority } : {}),
      ...(filters.tag !== "All" ? { tag: filters.tag } : {}),
    };
  }, [page, limit, sortBy, filters, debouncedSearch]);

  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await getInquiries(buildQueryParams());
      setInquiries(data.data || []);
      setPagination(
        data.pagination || { page: 1, limit, total: 0, totalPages: 1 },
      );
      if (data.facets) setFacets(data.facets);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load inquiries."));
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams, limit, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchList();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchList, refreshSignal]);

  const loadSavedViews = useCallback(async () => {
    try {
      const { data } = await getSavedViews();
      setSavedViews(data.data || []);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadSavedViews();
    }, 0);
    return () => clearTimeout(t);
  }, [loadSavedViews]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
    setSelectedIds([]);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSortBy("newest");
    setPage(1);
    setSelectedIds([]);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === inquiries.length && inquiries.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(inquiries.map((i) => i._id));
    }
  };

  const handleBulkAction = async (action, payload = {}) => {
    if (selectedIds.length === 0) return;
    try {
      setBulkBusy(true);
      const { data } = await bulkActionInquiries(selectedIds, action, payload);
      toast.success(data.message);
      setSelectedIds([]);
      setConfirmBulkDelete(false);
      await fetchList();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Bulk action failed."));
    } finally {
      setBulkBusy(false);
    }
  };

  const handleExport = async (onlySelected = false) => {
    try {
      setExporting(true);
      const params = buildQueryParams();
      if (onlySelected && selectedIds.length > 0) {
        params.ids = selectedIds.join(",");
      }
      await exportInquiriesCsv(params);
      toast.success("CSV exported safely.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Export failed."));
    } finally {
      setExporting(false);
    }
  };

  const handleCreateSavedView = async (e) => {
    e.preventDefault();
    if (!viewName.trim()) return;
    try {
      await createSavedView({
        name: viewName.trim(),
        filters,
        sortBy,
      });
      setViewName("");
      setSaveViewOpen(false);
      toast.success("Saved view created.");
      await loadSavedViews();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save view."));
    }
  };

  const applySavedView = (view) => {
    setFilters({ ...DEFAULT_FILTERS, ...(view.filters || {}) });
    setSortBy(view.sortBy || "newest");
    setPage(1);
  };

  const handleRemoveSavedView = async (id) => {
    try {
      await deleteSavedView(id);
      setSavedViews((prev) => prev.filter((v) => v._id !== id));
    } catch {
      toast.error("Could not delete saved view.");
    }
  };

  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (k === "search") return Boolean(v.trim());
    if (k === "archived") return Boolean(v);
    return v !== "All";
  }).length;

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            {filters.archived ? "Archived Inquiries" : "All Inquiries"}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Search, filter, score, assign, and export B2B leads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={filters.archived ? "secondary" : "outline"}
            size="sm"
            onClick={() => updateFilter("archived", !filters.archived)}
          >
            <Archive size={14} />
            {filters.archived ? "Viewing Archived" : "View Archived"}
          </Button>

          {isAdminOrAbove && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setImportOpen(true)}
            >
              <Upload size={14} />
              Import CSV
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            loading={exporting}
            onClick={() => handleExport(false)}
          >
            <Download size={14} />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Saved Views Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Saved Views:
        </span>
        {savedViews.map((v) => (
          <div
            key={v._id}
            className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-900"
          >
            <button
              type="button"
              onClick={() => applySavedView(v)}
              className="cursor-pointer font-medium text-zinc-700 hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-indigo-400"
            >
              {v.name}
            </button>
            <button
              type="button"
              onClick={() => handleRemoveSavedView(v._id)}
              aria-label={`Remove ${v.name}`}
              className="cursor-pointer text-zinc-400 hover:text-rose-500"
            >
              <X size={12} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setSaveViewOpen(true)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-zinc-300 px-2.5 py-1 text-xs text-zinc-500 hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700"
        >
          <BookmarkPlus size={12} />
          Save Current View
        </button>
      </div>

      {/* Search & Multi-Filter Card */}
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              placeholder="Search by name, company, email, phone, or INQ reference ID..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:bg-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <select
            aria-label="Sort inquiries"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-950"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>

          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw size={14} />
              Reset ({activeFilterCount})
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => updateFilter("status", e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="All">Status: All</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => updateFilter("priority", e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="All">Priority: All</option>
            <option value="High">High (70+)</option>
            <option value="Medium">Medium (45–69)</option>
            <option value="Low">Low (&lt;45)</option>
          </select>

          <select
            aria-label="Filter by country"
            value={filters.country}
            onChange={(e) => updateFilter("country", e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="All">Country: All</option>
            {facets.countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by industry"
            value={filters.industry}
            onChange={(e) => updateFilter("industry", e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="All">Industry: All</option>
            {(facets.industries.length ? facets.industries : INDUSTRIES).map(
              (ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ),
            )}
          </select>

          <select
            aria-label="Filter by company size"
            value={filters.companySize}
            onChange={(e) => updateFilter("companySize", e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="All">Size: All</option>
            {(facets.companySizes.length
              ? facets.companySizes
              : COMPANY_SIZES
            ).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by source"
            value={filters.source}
            onChange={(e) => updateFilter("source", e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="All">Source: All</option>
            {INQUIRY_SOURCES.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>

          {isAdminOrAbove ? (
            <select
              aria-label="Filter by assigned representative"
              value={filters.assignedTo}
              onChange={(e) => updateFilter("assignedTo", e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="All">Rep: All</option>
              <option value="unassigned">Unassigned</option>
              {teamMembers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          ) : (
            <select
              aria-label="Filter by tag"
              value={filters.tag}
              onChange={(e) => updateFilter("tag", e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="All">Tag: All</option>
              {facets.tags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
          <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Bulk change status"
              defaultValue=""
              disabled={bulkBusy}
              onChange={(e) => {
                if (e.target.value) handleBulkAction("status", { status: e.target.value });
                e.target.value = "";
              }}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="">Set Status...</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {isAdminOrAbove && (
              <select
                aria-label="Bulk assign representative"
                defaultValue=""
                disabled={bulkBusy}
                onChange={(e) => {
                  if (e.target.value)
                    handleBulkAction("assign", {
                      assignedTo: e.target.value === "none" ? null : e.target.value,
                    });
                  e.target.value = "";
                }}
                className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="">Assign Rep...</option>
                <option value="none">Unassign</option>
                {teamMembers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            )}

            <Button
              size="xs"
              variant="outline"
              onClick={() => handleExport(true)}
            >
              <Download size={13} />
              Export Selected
            </Button>

            {isAdminOrAbove && !filters.archived && (
              <Button
                size="xs"
                variant="outline"
                loading={bulkBusy}
                onClick={() => handleBulkAction("archive")}
              >
                Archive
              </Button>
            )}

            {isAdminOrAbove && filters.archived && (
              <Button
                size="xs"
                variant="outline"
                loading={bulkBusy}
                onClick={() => handleBulkAction("restore")}
              >
                Restore
              </Button>
            )}

            {isSuperAdmin && (
              <Button
                size="xs"
                variant="danger"
                onClick={() => setConfirmBulkDelete(true)}
              >
                <Trash2 size={13} />
                Delete
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60">
              <tr>
                <th className="w-10 px-4 py-3.5">
                  <input
                    type="checkbox"
                    aria-label="Select all inquiries on page"
                    checked={
                      inquiries.length > 0 &&
                      selectedIds.length === inquiries.length
                    }
                    onChange={toggleSelectAll}
                    className="h-3.5 w-3.5 rounded border-zinc-300 text-indigo-600"
                  />
                </th>
                <th className="px-4 py-3.5">Contact &amp; Ref</th>
                <th className="px-4 py-3.5">Company</th>
                <th className="px-4 py-3.5">Location &amp; Industry</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Score</th>
                <th className="px-4 py-3.5">Assigned</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonRow key={i} columns={9} />
                ))
              ) : inquiries.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6">
                    <EmptyState
                      title="No inquiries match your filters"
                      description="Reset active filters or adjust your search query."
                      action={
                        activeFilterCount > 0 && (
                          <Button variant="outline" size="sm" onClick={handleReset}>
                            Reset Filters
                          </Button>
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr
                    key={inq._id}
                    className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                  >
                    <td className="px-4 py-3.5">
                      <input
                        type="checkbox"
                        aria-label={`Select ${inq.fullName}`}
                        checked={selectedIds.includes(inq._id)}
                        onChange={() => toggleSelect(inq._id)}
                        className="h-3.5 w-3.5 rounded border-zinc-300 text-indigo-600"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onOpenInquiry(inq._id)}
                        className="cursor-pointer text-left"
                      >
                        <p className="font-semibold text-zinc-900 hover:text-indigo-600 dark:text-zinc-100 dark:hover:text-indigo-400">
                          {inq.fullName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500">
                          {inq.email} ·{" "}
                          <span className="font-mono">
                            {inq.referenceId || "LEGACY"}
                          </span>
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-[170px] truncate font-medium text-zinc-800 dark:text-zinc-200" title={inq.companyName}>
                        {inq.companyName}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {inq.companySize}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-zinc-800 dark:text-zinc-200">
                        {inq.country}
                      </p>
                      <p className="text-[11px] text-zinc-400">{inq.industry}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={inq.status || "New"} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge
                        priority={inq.priority || "Medium"}
                        score={inq.leadScore ?? 50}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-300">
                      {inq.assignedTo?.name || (
                        <span className="text-zinc-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-zinc-500">
                      {new Date(inq.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => onOpenInquiry(inq._id)}
                      >
                        <Eye size={14} />
                        Open
                      </Button>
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
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </div>

      {/* Mobile / Tablet Cards */}
      <div className="space-y-3 lg:hidden">
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        ) : inquiries.length === 0 ? (
          <EmptyState
            title="No inquiries found"
            description="Adjust filters or search criteria."
          />
        ) : (
          inquiries.map((inq) => (
            <div
              key={inq._id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(inq._id)}
                    onChange={() => toggleSelect(inq._id)}
                    className="mt-1 h-4 w-4 rounded border-zinc-300 text-indigo-600"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {inq.fullName}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {inq.companyName} · {inq.country}
                    </p>
                  </div>
                </div>
                <StatusBadge status={inq.status || "New"} />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800">
                <PriorityBadge
                  priority={inq.priority || "Medium"}
                  score={inq.leadScore ?? 50}
                />
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onOpenInquiry(inq._id)}
                >
                  View Record
                </Button>
              </div>
            </div>
          ))
        )}

        <div className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Save View Modal */}
      <Modal
        open={saveViewOpen}
        onClose={() => setSaveViewOpen(false)}
        title="Save Filter View"
        subtitle="Save current search, filter, and sorting configuration"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleCreateSavedView} className="space-y-4">
          <input
            type="text"
            value={viewName}
            onChange={(e) => setViewName(e.target.value)}
            placeholder="e.g. High-Priority US Leads"
            autoFocus
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSaveViewOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save View</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={() => handleBulkAction("delete")}
        loading={bulkBusy}
        title={`Permanently Delete ${selectedIds.length} Inquiries`}
        description="This action permanently deletes the selected inquiries and their notes/follow-ups. This cannot be undone."
        confirmLabel="Delete Selected"
      />

      <CsvImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={fetchList}
      />
    </div>
  );
};

export default InquiriesTab;
