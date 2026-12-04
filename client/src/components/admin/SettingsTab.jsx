import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  KeyRound,
  Mail,
  Monitor,
  Moon,
  Save,
  Sun,
} from "lucide-react";
import { changePassword, updateProfile } from "../../api/authApi";
import { getSystemStatus } from "../../api/crmApi";
import { getApiErrorMessage } from "../../api/client";
import { ROLE_LABELS, SORT_OPTIONS } from "../../data/crmConstants";
import { useAuth } from "../../context/AuthContext";
import { useAdminTheme } from "../../context/AdminThemeContext";
import { useToast } from "../../context/ToastContext";
import { Button } from "../ui/Button";

const SettingsTab = () => {
  const { user, setUser, isAdminOrAbove, capabilities } = useAuth();
  const { preference, setPreference } = useAdminTheme();
  const toast = useToast();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    title: user?.title || "",
    defaultDateRange: user?.preferences?.defaultDateRange || "30d",
    pageSize: user?.preferences?.pageSize || 15,
    defaultSort: user?.preferences?.defaultSort || "newest",
    emailNotifications: user?.preferences?.emailNotifications ?? true,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwd, setPwd] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPwd, setSavingPwd] = useState(false);

  const [sysStatus, setSysStatus] = useState(null);

  useEffect(() => {
    if (!isAdminOrAbove) return;
    getSystemStatus()
      .then(({ data }) => setSysStatus(data.data))
      .catch(() => {});
  }, [isAdminOrAbove]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const { data } = await updateProfile({
        name: profile.name,
        title: profile.title,
        preferences: {
          defaultDateRange: profile.defaultDateRange,
          pageSize: Number(profile.pageSize),
          defaultSort: profile.defaultSort,
          emailNotifications: profile.emailNotifications,
        },
      });
      setUser(data.data);
      toast.success("Profile & preferences saved.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    try {
      setSavingPwd(true);
      await changePassword({
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword,
      });
      setPwd({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Password updated successfully.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Password update failed."));
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Settings &amp; Workspace Preferences
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Manage your profile, dashboard theme, security credentials, and system
          status.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile & Preferences */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <h3 className="text-sm font-semibold">Profile &amp; CRM Defaults</h3>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Display Name
              </label>
              <input
                value={profile.name}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Job Title
              </label>
              <input
                value={profile.title}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, title: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Email Address
              </label>
              <input
                disabled
                value={user?.email || ""}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Default Table Page Size
              </label>
              <select
                value={profile.pageSize}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, pageSize: Number(e.target.value) }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                {[10, 15, 25, 50].map((s) => (
                  <option key={s} value={s}>
                    {s} rows
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Default Inquiry Sort
              </label>
              <select
                value={profile.defaultSort}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, defaultSort: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={profile.emailNotifications}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  emailNotifications: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-zinc-300 text-indigo-600"
            />
            Receive email notifications when leads are assigned (when SMTP is configured)
          </label>

          <Button type="submit" size="sm" loading={savingProfile}>
            <Save size={14} />
            Save Profile &amp; Preferences
          </Button>
        </form>

        {/* Appearance + Password */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="text-sm font-semibold">CRM Appearance</h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Saved independently from the public website theme.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {[
                { id: "light", label: "Light", icon: Sun },
                { id: "dark", label: "Dark", icon: Moon },
                { id: "system", label: "System", icon: Monitor },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = preference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreference(opt.id)}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition ${
                      active
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <Icon size={15} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleChangePassword}
            className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center gap-2">
              <KeyRound size={16} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-semibold">Change Password</h3>
            </div>
            <input
              type="password"
              required
              placeholder="Current password"
              value={pwd.currentPassword}
              onChange={(e) =>
                setPwd((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="password"
                required
                minLength={8}
                placeholder="New password (min 8)"
                value={pwd.newPassword}
                onChange={(e) =>
                  setPwd((p) => ({ ...p, newPassword: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Confirm new password"
                value={pwd.confirmPassword}
                onChange={(e) =>
                  setPwd((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <Button type="submit" size="sm" variant="outline" loading={savingPwd}>
              Update Password
            </Button>
          </form>
        </div>
      </div>

      {/* System Status Panel (Admin+) */}
      {isAdminOrAbove && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="text-sm font-semibold">System Health &amp; Integrations</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-200/80 p-3.5 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Database size={14} /> Database Status
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={14} />
                {sysStatus?.databaseStatus || "connected"}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200/80 p-3.5 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Mail size={14} /> SMTP Email Service
              </div>
              <p className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {sysStatus?.emailConfigured || capabilities.emailConfigured
                  ? "Configured & Ready"
                  : "Not Configured (Optional)"}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                Set SMTP_HOST, SMTP_USER, SMTP_PASS in server/.env to enable
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200/80 p-3.5 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">Application Version</p>
              <p className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                v{sysStatus?.appVersion || "2.0.0"} · {sysStatus?.totalInquiries ?? "—"} Inquiries
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsTab;
