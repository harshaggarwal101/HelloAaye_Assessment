import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  CalendarClock,
  CheckCircle2,
  Edit3,
  MessageSquarePlus,
  Save,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import {
  archiveInquiry,
  assignInquiry,
  deleteInquiry,
  getInquiryById,
  restoreInquiry,
  updateInquiry,
  updateInquiryStatus,
  updateInquiryTags,
} from "../../api/inquiryApi";
import {
  completeFollowUp,
  createFollowUp,
  createNote,
  deleteFollowUp,
  deleteNote,
  updateNote,
} from "../../api/crmApi";
import { getApiErrorMessage } from "../../api/client";
import {
  COMPANY_SIZES,
  INDUSTRIES,
  LEAD_STATUSES,
  SUGGESTED_TAGS,
} from "../../data/crmConstants";
import { COUNTRIES } from "../../data/countries";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Drawer } from "../ui/Drawer";
import { Button } from "../ui/Button";
import { PriorityBadge, StatusBadge, TagBadge } from "../ui/Badge";
import { ConfirmDialog } from "../ui/Modal";

const InquiryDetailDrawer = ({
  inquiryId,
  teamMembers = [],
  onClose,
  onMutated,
  onSelectInquiry,
}) => {
  const { user, isSuperAdmin, isAdminOrAbove } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Edit contact state
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Tags
  const [newTag, setNewTag] = useState("");

  // Notes
  const [noteText, setNoteText] = useState("");
  const [addingNote, setAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");

  // Follow-ups
  const [fuForm, setFuForm] = useState({
    title: "",
    type: "Call",
    scheduledAt: "",
    note: "",
    assignedTo: "",
  });
  const [addingFu, setAddingFu] = useState(false);

  // Confirm delete
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!inquiryId) return;
    try {
      setLoading(true);
      const { data } = await getInquiryById(inquiryId);
      setDetail(data.data);
      const inq = data.data.inquiry;
      setEditForm({
        fullName: inq.fullName || "",
        companyName: inq.companyName || "",
        email: inq.email || "",
        phone: inq.phone || "",
        country: inq.country || "",
        industry: inq.industry || "",
        companySize: inq.companySize || "",
        message: inq.message || "",
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load inquiry details."));
      onClose?.();
    } finally {
      setLoading(false);
    }
  }, [inquiryId, onClose, toast]);

  useEffect(() => {
    if (!inquiryId) return undefined;
    const t = setTimeout(() => {
      loadDetail();
    }, 0);
    return () => clearTimeout(t);
  }, [inquiryId, loadDetail]);

  const inq = detail?.inquiry;

  const handleStatusChange = async (status) => {
    try {
      await updateInquiryStatus(inq._id, status);
      toast.success(`Status updated to ${status}`);
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update status."));
    }
  };

  const handleAssignChange = async (assignedTo) => {
    try {
      await assignInquiry(inq._id, assignedTo || null);
      toast.success(assignedTo ? "Lead assigned." : "Lead unassigned.");
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not assign lead."));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      setSavingEdit(true);
      await updateInquiry(inq._id, editForm);
      toast.success("Lead details updated & score recalculated.");
      setEditing(false);
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update lead."));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddTag = async (tagValue) => {
    const clean = tagValue.trim();
    if (!clean) return;
    const currentTags = inq.tags || [];
    if (currentTags.includes(clean)) {
      setNewTag("");
      return;
    }
    try {
      await updateInquiryTags(inq._id, [...currentTags, clean]);
      setNewTag("");
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to add tag."));
    }
  };

  const handleRemoveTag = async (tagToRemove) => {
    try {
      const nextTags = (inq.tags || []).filter((t) => t !== tagToRemove);
      await updateInquiryTags(inq._id, nextTags);
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to remove tag."));
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      setAddingNote(true);
      await createNote(inq._id, noteText.trim());
      setNoteText("");
      toast.success("Internal note added.");
      await loadDetail();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to add note."));
    } finally {
      setAddingNote(false);
    }
  };

  const handleSaveNoteEdit = async (noteId) => {
    if (!editingNoteText.trim()) return;
    try {
      await updateNote(noteId, editingNoteText.trim());
      setEditingNoteId(null);
      setEditingNoteText("");
      toast.success("Note updated.");
      await loadDetail();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update note."));
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      await deleteNote(noteId);
      toast.success("Note deleted.");
      await loadDetail();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to delete note."));
    }
  };

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!fuForm.title.trim() || !fuForm.scheduledAt) {
      toast.error("Please enter a title and scheduled date/time.");
      return;
    }
    try {
      setAddingFu(true);
      await createFollowUp({
        inquiryId: inq._id,
        title: fuForm.title.trim(),
        type: fuForm.type,
        scheduledAt: fuForm.scheduledAt,
        note: fuForm.note.trim(),
        assignedTo: fuForm.assignedTo || inq.assignedTo?._id || user._id,
      });
      setFuForm({ title: "", type: "Call", scheduledAt: "", note: "", assignedTo: "" });
      toast.success("Follow-up scheduled.");
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to schedule follow-up."));
    } finally {
      setAddingFu(false);
    }
  };

  const handleCompleteFollowUp = async (fuId) => {
    try {
      await completeFollowUp(fuId);
      toast.success("Follow-up marked completed.");
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not complete follow-up."));
    }
  };

  const handleDeleteFollowUp = async (fuId) => {
    try {
      await deleteFollowUp(fuId);
      toast.success("Follow-up deleted.");
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not delete follow-up."));
    }
  };

  const handleArchiveToggle = async () => {
    try {
      if (inq.isArchived) {
        await restoreInquiry(inq._id);
        toast.success("Inquiry restored.");
      } else {
        await archiveInquiry(inq._id);
        toast.success("Inquiry archived.");
      }
      await loadDetail();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Archive action failed."));
    }
  };

  const handlePermanentDelete = async () => {
    try {
      setDeleting(true);
      await deleteInquiry(inq._id);
      toast.success("Inquiry permanently deleted.");
      setConfirmDeleteOpen(false);
      onClose?.();
      onMutated?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Delete failed."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Drawer
        open={Boolean(inquiryId)}
        onClose={onClose}
        title={inq ? `${inq.fullName} · ${inq.companyName}` : "Loading Lead..."}
        subtitle={
          inq
            ? `${inq.referenceId || inq._id} · Created ${new Date(inq.createdAt).toLocaleString()}`
            : ""
        }
        headerActions={
          inq && (
            <div className="flex items-center gap-1.5">
              {isAdminOrAbove && (
                <Button
                  variant="outline"
                  size="xs"
                  onClick={handleArchiveToggle}
                  title={inq.isArchived ? "Restore inquiry" : "Archive inquiry"}
                >
                  {inq.isArchived ? (
                    <ArchiveRestore size={14} />
                  ) : (
                    <Archive size={14} />
                  )}
                  <span className="hidden sm:inline">
                    {inq.isArchived ? "Restore" : "Archive"}
                  </span>
                </Button>
              )}
              {isSuperAdmin && (
                <Button
                  variant="danger"
                  size="xs"
                  onClick={() => setConfirmDeleteOpen(true)}
                  title="Permanently delete inquiry"
                >
                  <Trash2 size={14} />
                </Button>
              )}
            </div>
          )
        }
      >
        {loading || !inq ? (
          <div className="space-y-4">
            <div className="h-20 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-48 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Duplicate Warning Banner */}
            {(detail.duplicates || []).length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <AlertTriangle size={15} />
                  Potential Duplicate Submissions Detected ({detail.duplicates.length})
                </div>
                <div className="mt-2 space-y-1">
                  {detail.duplicates.map((dup) => (
                    <button
                      key={dup._id}
                      type="button"
                      onClick={() => onSelectInquiry?.(dup._id)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-white/80 px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-white dark:bg-zinc-900/70 dark:text-zinc-200"
                    >
                      <span>
                        {dup.fullName} ({dup.companyName}) · {dup.referenceId}
                      </span>
                      <StatusBadge status={dup.status || "New"} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Control Bar */}
            <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/60 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Lead Status
                </label>
                <select
                  aria-label="Lead status"
                  value={inq.status || "New"}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-950"
                >
                  {LEAD_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Assigned Rep
                </label>
                {isAdminOrAbove ? (
                  <select
                    aria-label="Assigned representative"
                    value={inq.assignedTo?._id || ""}
                    onChange={(e) => handleAssignChange(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <option value="">Unassigned</option>
                    {teamMembers.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {inq.assignedTo?.name || "Unassigned"}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Lead Score
                </label>
                <div className="flex items-center gap-2 py-0.5">
                  <PriorityBadge
                    priority={inq.priority || "Medium"}
                    score={inq.leadScore ?? 50}
                  />
                  <span className="text-[11px] text-zinc-400">
                    {inq.source || "Direct"}
                  </span>
                </div>
              </div>
            </div>

            {/* Sub-navigation Tabs */}
            <div className="flex flex-wrap gap-1 border-b border-zinc-200 dark:border-zinc-800">
              {[
                { id: "overview", label: "Record & Score" },
                {
                  id: "notes",
                  label: `Notes (${detail.notes?.length || 0})`,
                },
                {
                  id: "followups",
                  label: `Follow-ups (${detail.followUps?.length || 0})`,
                },
                {
                  id: "timeline",
                  label: `Timeline (${detail.activity?.length || 0})`,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`cursor-pointer border-b-2 px-3 py-2 text-xs font-medium transition ${
                    activeTab === t.id
                      ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                      : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB: Overview & Edit */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Contact &amp; Inquiry Information
                  </h4>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setEditing((e) => !e)}
                  >
                    <Edit3 size={13} />
                    {editing ? "Cancel" : "Edit Lead"}
                  </Button>
                </div>

                {editing ? (
                  <form onSubmit={handleSaveEdit} className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs text-zinc-500">
                          Full Name
                        </label>
                        <input
                          value={editForm.fullName}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, fullName: e.target.value }))
                          }
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-500">
                          Company Name
                        </label>
                        <input
                          value={editForm.companyName}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              companyName: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-500">
                          Email
                        </label>
                        <input
                          type="email"
                          value={editForm.email}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, email: e.target.value }))
                          }
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-500">
                          Phone
                        </label>
                        <input
                          value={editForm.phone}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, phone: e.target.value }))
                          }
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-500">
                          Country
                        </label>
                        <select
                          value={editForm.country}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, country: e.target.value }))
                          }
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c.code} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-zinc-500">
                          Industry
                        </label>
                        <select
                          value={editForm.industry}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              industry: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          {INDUSTRIES.map((i) => (
                            <option key={i} value={i}>
                              {i}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs text-zinc-500">
                          Company Size
                        </label>
                        <select
                          value={editForm.companySize}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              companySize: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          {COMPANY_SIZES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-500">
                        Inquiry Message
                      </label>
                      <textarea
                        rows={3}
                        value={editForm.message}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, message: e.target.value }))
                        }
                        className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      />
                    </div>
                    <Button type="submit" size="sm" loading={savingEdit}>
                      <Save size={14} />
                      Save Changes
                    </Button>
                  </form>
                ) : (
                  <div className="grid gap-3 rounded-xl border border-zinc-200 p-4 text-xs dark:border-zinc-800 sm:grid-cols-2">
                    <div>
                      <span className="text-zinc-400">Email</span>
                      <p className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {inq.email}
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-400">Phone</span>
                      <p className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {inq.phone}
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-400">Country</span>
                      <p className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {inq.country}
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-400">Industry</span>
                      <p className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {inq.industry}
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-400">Company Size</span>
                      <p className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {inq.companySize}
                      </p>
                    </div>
                    <div>
                      <span className="text-zinc-400">Last Updated</span>
                      <p className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {new Date(inq.updatedAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="sm:col-span-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                      <span className="text-zinc-400">Message</span>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                        {inq.message}
                      </p>
                    </div>
                  </div>
                )}

                {/* Tags */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    <Tag size={13} />
                    Lead Tags
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(inq.tags || []).map((t) => (
                      <TagBadge
                        key={t}
                        label={t}
                        onRemove={() => handleRemoveTag(t)}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag(newTag);
                        }
                      }}
                      placeholder="Add custom tag..."
                      className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => handleAddTag(newTag)}
                    >
                      Add
                    </Button>
                    {SUGGESTED_TAGS.filter(
                      (st) => !(inq.tags || []).includes(st),
                    )
                      .slice(0, 4)
                      .map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleAddTag(st)}
                          className="cursor-pointer rounded-md border border-dashed border-zinc-300 px-2 py-0.5 text-[11px] text-zinc-500 hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700"
                        >
                          + {st}
                        </button>
                      ))}
                  </div>
                </div>

                {/* Transparent Lead Score Breakdown */}
                <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      <Sparkles size={13} className="text-indigo-500" />
                      Rule-Based Score Breakdown
                    </span>
                    <span className="text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                      {inq.leadScore ?? 50} / 100
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {(inq.scoreBreakdown || []).length === 0 ? (
                      <p className="text-xs text-zinc-400">
                        Legacy record — edit &amp; save to compute detailed factor breakdown.
                      </p>
                    ) : (
                      inq.scoreBreakdown.map((f) => (
                        <div
                          key={f.factor}
                          className="flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-medium text-zinc-800 dark:text-zinc-200">
                              {f.factor}
                            </span>
                            <p className="text-[11px] text-zinc-400">
                              {f.reason}
                            </p>
                          </div>
                          <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                            +{f.points}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: Internal Notes */}
            {activeTab === "notes" && (
              <div className="space-y-4">
                <form onSubmit={handleAddNote} className="space-y-2.5">
                  <textarea
                    rows={3}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add a private internal note (never visible to customers)..."
                    className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <Button type="submit" size="sm" loading={addingNote}>
                    <MessageSquarePlus size={14} />
                    Add Internal Note
                  </Button>
                </form>

                <div className="space-y-3">
                  {(detail.notes || []).length === 0 ? (
                    <p className="py-8 text-center text-xs text-zinc-400">
                      No internal notes yet.
                    </p>
                  ) : (
                    detail.notes.map((n) => {
                      const canEdit =
                        isSuperAdmin || n.author?._id === user?._id;
                      const isEditingThis = editingNoteId === n._id;
                      return (
                        <div
                          key={n._id}
                          className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {n.author?.name || "Team Member"}
                            </span>
                            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                              <span>
                                {new Date(n.createdAt).toLocaleString()}
                                {n.isEdited ? " (edited)" : ""}
                              </span>
                              {canEdit && !isEditingThis && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingNoteId(n._id);
                                      setEditingNoteText(n.content);
                                    }}
                                    className="cursor-pointer text-indigo-600 hover:underline dark:text-indigo-400"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteNote(n._id)}
                                    className="cursor-pointer text-rose-600 hover:underline dark:text-rose-400"
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          {isEditingThis ? (
                            <div className="mt-2 space-y-2">
                              <textarea
                                rows={2}
                                value={editingNoteText}
                                onChange={(e) =>
                                  setEditingNoteText(e.target.value)
                                }
                                className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="xs"
                                  onClick={() => handleSaveNoteEdit(n._id)}
                                >
                                  Save
                                </Button>
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() => setEditingNoteId(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                              {n.content}
                            </p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB: Follow-ups */}
            {activeTab === "followups" && (
              <div className="space-y-5">
                <form
                  onSubmit={handleAddFollowUp}
                  className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Schedule Follow-up Reminder
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Follow-up title (e.g. Discovery call)"
                      value={fuForm.title}
                      onChange={(e) =>
                        setFuForm((f) => ({ ...f, title: e.target.value }))
                      }
                      className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <select
                      value={fuForm.type}
                      onChange={(e) =>
                        setFuForm((f) => ({ ...f, type: e.target.value }))
                      }
                      className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      {["Call", "Email", "Demo", "Proposal Review", "Check-in"].map(
                        (t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ),
                      )}
                    </select>
                    <input
                      type="datetime-local"
                      value={fuForm.scheduledAt}
                      onChange={(e) =>
                        setFuForm((f) => ({ ...f, scheduledAt: e.target.value }))
                      }
                      className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    {isAdminOrAbove && (
                      <select
                        value={fuForm.assignedTo}
                        onChange={(e) =>
                          setFuForm((f) => ({ ...f, assignedTo: e.target.value }))
                        }
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                      >
                        <option value="">
                          Assign to ({inq.assignedTo?.name || user?.name})
                        </option>
                        {teamMembers.map((m) => (
                          <option key={m._id} value={m._id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Optional notes..."
                    value={fuForm.note}
                    onChange={(e) =>
                      setFuForm((f) => ({ ...f, note: e.target.value }))
                    }
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                  />
                  <Button type="submit" size="sm" loading={addingFu}>
                    <CalendarClock size={14} />
                    Schedule Follow-up
                  </Button>
                </form>

                <div className="space-y-2.5">
                  {(detail.followUps || []).length === 0 ? (
                    <p className="py-6 text-center text-xs text-zinc-400">
                      No follow-ups scheduled for this lead.
                    </p>
                  ) : (
                    detail.followUps.map((fu) => {
                      const overdue =
                        fu.status === "pending" &&
                        new Date(fu.scheduledAt) < new Date();
                      return (
                        <div
                          key={fu._id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                {fu.title}
                              </span>
                              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                {fu.type}
                              </span>
                              {fu.status === "completed" ? (
                                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                                  Completed
                                </span>
                              ) : overdue ? (
                                <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                                  Overdue
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-[11px] text-zinc-500">
                              {new Date(fu.scheduledAt).toLocaleString()} ·{" "}
                              {fu.assignedTo?.name}
                            </p>
                            {fu.note && (
                              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                                {fu.note}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {fu.status === "pending" && (
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => handleCompleteFollowUp(fu._id)}
                              >
                                <CheckCircle2 size={13} />
                                Done
                              </Button>
                            )}
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() => handleDeleteFollowUp(fu._id)}
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB: Activity Timeline */}
            {activeTab === "timeline" && (
              <div className="space-y-3">
                {(detail.activity || []).length === 0 ? (
                  <p className="py-8 text-center text-xs text-zinc-400">
                    No activity recorded yet.
                  </p>
                ) : (
                  detail.activity.map((act) => (
                    <div
                      key={act._id}
                      className="flex gap-3 border-l-2 border-indigo-200 pl-3.5 dark:border-indigo-500/30"
                    >
                      <div>
                        <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                          {act.summary}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                          {act.actorName} ({act.actorRole}) ·{" "}
                          {new Date(act.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handlePermanentDelete}
        loading={deleting}
        title="Permanently Delete Inquiry"
        description="This permanently deletes the inquiry along with all associated internal notes and follow-ups. Consider archiving instead if you may need historical reporting."
        confirmLabel="Permanently Delete"
      />
    </>
  );
};

export default InquiryDetailDrawer;
