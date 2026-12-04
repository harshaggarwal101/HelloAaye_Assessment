import { useCallback, useEffect, useState } from "react";
import { Plus, Shield, UserCheck, UserX } from "lucide-react";
import {
  createTeamUser,
  getAllUsers,
  updateTeamUser,
} from "../../api/authApi";
import { getApiErrorMessage } from "../../api/client";
import { ROLE_LABELS } from "../../data/crmConstants";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

const TeamTab = ({ onTeamChanged }) => {
  const { user, isSuperAdmin } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "sales_rep",
    title: "",
  });

  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    title: "",
    role: "sales_rep",
    newPassword: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await getAllUsers();
      setUsers(data.data || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load team members."));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadUsers();
    }, 0);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      await createTeamUser(form);
      toast.success("Team member provisioned.");
      setForm({ name: "", email: "", password: "", role: "sales_rep", title: "" });
      setCreateOpen(false);
      await loadUsers();
      onTeamChanged?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to create team member."));
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (target) => {
    try {
      await updateTeamUser(target._id, { isActive: !target.isActive });
      toast.success(
        target.isActive ? "Account deactivated." : "Account activated.",
      );
      await loadUsers();
      onTeamChanged?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update user status."));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      setSavingEdit(true);
      await updateTeamUser(editUser._id, {
        name: editForm.name,
        title: editForm.title,
        role: editForm.role,
        ...(editForm.newPassword ? { newPassword: editForm.newPassword } : {}),
      });
      toast.success("Team member updated.");
      setEditUser(null);
      await loadUsers();
      onTeamChanged?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Update failed."));
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Team &amp; Role Management
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Provision sales representatives and manage role-based permissions.
          </p>
        </div>

        {isSuperAdmin && (
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={15} />
            Add Team Member
          </Button>
        )}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Last Login</th>
                  {isSuperAdmin && <th className="px-5 py-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {users.map((member) => (
                  <tr key={member._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-zinc-900 dark:text-white">
                        {member.name}
                        {member._id === user?._id && (
                          <span className="ml-2 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {member.email} {member.title ? `· ${member.title}` : ""}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium dark:border-zinc-700 dark:bg-zinc-800">
                        <Shield size={11} />
                        {ROLE_LABELS[member.role] || member.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {member.isActive ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <UserCheck size={13} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                          <UserX size={13} /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-500">
                      {member.lastLoginAt
                        ? new Date(member.lastLoginAt).toLocaleString()
                        : "Never"}
                    </td>
                    {isSuperAdmin && (
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-2">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setEditUser(member);
                              setEditForm({
                                name: member.name,
                                title: member.title || "",
                                role: member.role,
                                newPassword: "",
                              });
                            }}
                          >
                            Edit
                          </Button>
                          {member._id !== user?._id && (
                            <Button
                              size="xs"
                              variant={member.isActive ? "ghost" : "outline"}
                              onClick={() => handleToggleActive(member)}
                            >
                              {member.isActive ? "Deactivate" : "Activate"}
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Member Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision Team Member"
        subtitle="Create a new Admin or Sales Representative account"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Full Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Alex Rivera"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Work Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="alex@company.com"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="sales_rep">Sales Rep</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Job Title</label>
              <input
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="Account Executive"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">
              Initial Password (min 8 chars)
            </label>
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm((f) => ({ ...f, password: e.target.value }))
              }
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create Account
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Member Modal */}
      <Modal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title={`Edit ${editUser?.name || "Member"}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Full Name</label>
            <input
              required
              value={editForm.name}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, name: e.target.value }))
              }
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Role</label>
              <select
                value={editForm.role}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, role: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="sales_rep">Sales Rep</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Title</label>
              <input
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, title: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">
              Reset Password (leave blank to keep unchanged)
            </label>
            <input
              type="password"
              minLength={8}
              value={editForm.newPassword}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, newPassword: e.target.value }))
              }
              placeholder="Optional new password"
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingEdit}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeamTab;
