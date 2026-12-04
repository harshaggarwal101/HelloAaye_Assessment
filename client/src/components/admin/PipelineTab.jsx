import { useCallback, useEffect, useState } from "react";
import { GripVertical, Search } from "lucide-react";
import { getInquiries, updateInquiryStatus } from "../../api/inquiryApi";
import { getApiErrorMessage } from "../../api/client";
import { PIPELINE_STAGES, STATUS_STYLES } from "../../data/crmConstants";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useDebounce } from "../../hooks/useDebounce";
import { PriorityBadge } from "../ui/Badge";

const PipelineTab = ({
  teamMembers = [],
  onOpenInquiry,
  refreshSignal = 0,
}) => {
  const { isAdminOrAbove } = useAuth();
  const toast = useToast();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [assignedTo, setAssignedTo] = useState("All");
  const [draggedId, setDraggedId] = useState(null);
  const [dropTargetStage, setDropTargetStage] = useState(null);

  const debouncedSearch = useDebounce(search, 250);

  const loadPipeline = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await getInquiries({
        limit: 100,
        archived: "false",
        sortBy: "score_desc",
        ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
        ...(assignedTo !== "All" ? { assignedTo } : {}),
      });
      setLeads(data.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load Kanban pipeline."));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, assignedTo, toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadPipeline();
    }, 0);
    return () => clearTimeout(t);
  }, [loadPipeline, refreshSignal]);

  const moveLeadToStage = async (inquiryId, targetStage) => {
    const existing = leads.find((l) => l._id === inquiryId);
    if (!existing || (existing.status || "New") === targetStage) return;

    const prevStatus = existing.status || "New";
    // Optimistically show moving indicator, but revert immediately if backend rejects
    setLeads((prev) =>
      prev.map((l) => (l._id === inquiryId ? { ...l, status: targetStage } : l)),
    );

    try {
      await updateInquiryStatus(inquiryId, targetStage);
      toast.success(`${existing.companyName} moved to ${targetStage}`);
    } catch (err) {
      // Revert UI state on failure
      setLeads((prev) =>
        prev.map((l) =>
          l._id === inquiryId ? { ...l, status: prevStatus } : l,
        ),
      );
      toast.error(getApiErrorMessage(err, "Could not update lead stage."));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Lead Pipeline
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Drag cards across columns or use the stage selector to update status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter pipeline..."
              className="w-52 rounded-xl border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          {isAdminOrAbove && (
            <select
              aria-label="Filter pipeline by rep"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="All">All Reps</option>
              <option value="unassigned">Unassigned</option>
              {teamMembers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STAGES.map((stage) => {
            const stageLeads = leads.filter(
              (l) => (l.status || "New") === stage,
            );
            const isOver = dropTargetStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropTargetStage(stage);
                }}
                onDragLeave={() => setDropTargetStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropTargetStage(null);
                  const id = e.dataTransfer.getData("text/plain") || draggedId;
                  if (id) moveLeadToStage(id, stage);
                  setDraggedId(null);
                }}
                className={`flex min-h-[420px] w-72 shrink-0 flex-col rounded-2xl border p-3 transition ${
                  isOver
                    ? "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-500/10"
                    : "border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/50"
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[stage]}`}
                  >
                    {stage}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold tabular-nums text-zinc-600 shadow-2xs dark:bg-zinc-900 dark:text-zinc-300">
                    {stageLeads.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {stageLeads.length === 0 ? (
                    <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-zinc-200 text-xs text-zinc-400 dark:border-zinc-800">
                      Drop leads here
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead._id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedId(lead._id);
                          e.dataTransfer.setData("text/plain", lead._id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDropTargetStage(null);
                        }}
                        className="group rounded-xl border border-zinc-200 bg-white p-3.5 shadow-2xs transition hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenInquiry(lead._id)}
                            className="min-w-0 cursor-pointer text-left"
                          >
                            <p className="truncate text-xs font-semibold text-zinc-950 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                              {lead.companyName}
                            </p>
                            <p className="truncate text-[11px] text-zinc-500">
                              {lead.fullName}
                            </p>
                          </button>
                          <GripVertical
                            size={14}
                            className="shrink-0 cursor-grab text-zinc-300 dark:text-zinc-600"
                          />
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <PriorityBadge
                            priority={lead.priority || "Medium"}
                            score={lead.leadScore ?? 50}
                          />
                          <span className="truncate text-[11px] text-zinc-400">
                            {lead.assignedTo?.name || "Unassigned"}
                          </span>
                        </div>

                        <div className="mt-2.5 border-t border-zinc-100 pt-2 dark:border-zinc-800">
                          <select
                            aria-label={`Move ${lead.companyName} stage`}
                            value={lead.status || "New"}
                            onChange={(e) =>
                              moveLeadToStage(lead._id, e.target.value)
                            }
                            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] text-zinc-700 outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                          >
                            {PIPELINE_STAGES.map((st) => (
                              <option key={st} value={st}>
                                Stage: {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PipelineTab;
