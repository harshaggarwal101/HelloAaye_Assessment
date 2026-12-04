import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bell,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Inbox,
  KanbanSquare,
  Keyboard,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAdminTheme } from "../../context/AdminThemeContext";
import { ROLE_LABELS } from "../../data/crmConstants";
import { BrandLogo } from "../Navbar";
import { CommandPalette } from "../ui/CommandPalette";
import { Modal } from "../ui/Modal";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../api/crmApi";

const ADMIN_NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, roles: ["super_admin", "admin", "sales_rep"] },
  { id: "inquiries", label: "All Inquiries", icon: Inbox, roles: ["super_admin", "admin", "sales_rep"] },
  { id: "pipeline", label: "Lead Pipeline", icon: KanbanSquare, roles: ["super_admin", "admin", "sales_rep"] },
  { id: "followups", label: "Follow-ups", icon: CalendarClock, roles: ["super_admin", "admin", "sales_rep"] },
  { id: "analytics", label: "Analytics", icon: BarChart3, roles: ["super_admin", "admin", "sales_rep"] },
  { id: "team", label: "Team Management", icon: Users, roles: ["super_admin", "admin"] },
  { id: "logs", label: "Activity Logs", icon: Activity, roles: ["super_admin", "admin"] },
  { id: "settings", label: "Settings", icon: Settings, roles: ["super_admin", "admin", "sales_rep"] },
];

const SidebarNav = ({
  mobile = false,
  collapsed = false,
  activeTab,
  visibleNav,
  onToggleCollapse,
  onSelectTab,
  onCloseMobile,
}) => (
  <div className="flex h-full flex-col justify-between">
    <div>
      <div
        className={`flex h-16 items-center border-b border-zinc-200 px-4 dark:border-zinc-800 ${
          collapsed && !mobile ? "justify-center" : "justify-between"
        }`}
      >
        {(!collapsed || mobile) && <BrandLogo size="sm" />}
        {!mobile ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="cursor-pointer rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        ) : (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav aria-label="CRM navigation" className="space-y-1 p-3">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={collapsed && !mobile ? item.label : undefined}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
              } ${collapsed && !mobile ? "justify-center px-2" : ""}`}
            >
              <Icon size={18} className="shrink-0" />
              {(!collapsed || mobile) && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
    </div>

    <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
      <Link
        to="/"
        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 ${
          collapsed && !mobile ? "justify-center px-2" : ""
        }`}
        title="View Public Website"
      >
        <ExternalLink size={15} className="shrink-0" />
        {(!collapsed || mobile) && <span>Public Website</span>}
      </Link>
    </div>
  </div>
);

const AdminLayout = ({
  activeTab,
  onSelectTab,
  onOpenInquiry,
  children,
}) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useAdminTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const visibleNav = ADMIN_NAV_ITEMS.filter((item) =>
    item.roles.includes(user?.role || "sales_rep"),
  );

  const currentTabMeta =
    visibleNav.find((i) => i.id === activeTab) || visibleNav[0];

  const loadNotifications = async () => {
    try {
      const { data } = await getNotifications();
      setNotifications(data.data || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore silent polling errors
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadNotifications();
    }, 0);
    const interval = setInterval(loadNotifications, 45000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        e.key === "?" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          document.activeElement?.tagName,
        )
      ) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "i"
      ) {
        e.preventDefault();
        onSelectTab("inquiries");
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "p"
      ) {
        e.preventDefault();
        onSelectTab("pipeline");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSelectTab]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleMarkRead = async (notif) => {
    if (!notif.isRead) {
      try {
        await markNotificationRead(notif._id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n)),
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Ignore
      }
    }
    if (notif.inquiry?._id || notif.inquiry) {
      setNotifOpen(false);
      onOpenInquiry?.(notif.inquiry?._id || notif.inquiry);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-zinc-200 bg-white transition-all duration-200 dark:border-zinc-800 dark:bg-zinc-900 lg:block ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarNav
            collapsed={collapsed}
            activeTab={activeTab}
            visibleNav={visibleNav}
            onToggleCollapse={() => setCollapsed((c) => !c)}
            onSelectTab={(id) => {
              onSelectTab(id);
              setMobileNavOpen(false);
            }}
            onCloseMobile={() => setMobileNavOpen(false)}
          />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-zinc-950/60 backdrop-blur-xs lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <aside className="h-full w-68 border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <SidebarNav
              mobile
              collapsed={false}
              activeTab={activeTab}
              visibleNav={visibleNav}
              onToggleCollapse={() => {}}
              onSelectTab={(id) => {
                onSelectTab(id);
                setMobileNavOpen(false);
              }}
              onCloseMobile={() => setMobileNavOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 lg:hidden"
            >
              <Menu size={19} />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="hidden font-medium text-zinc-400 sm:inline">
                FlowCRM
              </span>
              <span className="hidden text-zinc-300 dark:text-zinc-700 sm:inline">
                /
              </span>
              <h1 className="truncate font-semibold text-zinc-950 dark:text-white">
                {currentTabMeta?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-500 transition hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Search CRM...</span>
              <kbd className="hidden rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 sm:inline">
                ⌘K
              </kbd>
            </button>

            {/* Keyboard Shortcuts Button */}
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard shortcuts (?)"
              aria-label="Keyboard shortcuts"
              className="hidden cursor-pointer rounded-xl border border-zinc-200 p-2 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 sm:inline-flex"
            >
              <Keyboard size={16} />
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="cursor-pointer rounded-xl border border-zinc-200 p-2 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative cursor-pointer rounded-xl border border-zinc-200 p-2 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                      >
                        <CheckCheck size={13} />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-zinc-100 overflow-y-auto dark:divide-zinc-800">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-xs text-zinc-500">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => handleMarkRead(n)}
                          className={`flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-800/60 ${
                            !n.isRead ? "bg-indigo-50/40 dark:bg-indigo-500/5" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                              {n.title}
                            </span>
                            {!n.isRead && (
                              <span className="h-2 w-2 rounded-full bg-indigo-600" />
                            )}
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400">
                            {n.message}
                          </p>
                          <span className="text-[10px] text-zinc-400">
                            {new Date(n.createdAt).toLocaleString()}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 px-2.5 py-1.5 text-left transition hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-xs font-semibold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="hidden text-left md:block">
                  <p className="max-w-[110px] truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {user?.name}
                  </p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    {ROLE_LABELS[user?.role] || user?.role}
                  </p>
                </div>
                <ChevronDown size={14} className="text-zinc-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="border-b border-zinc-100 px-3 py-2 dark:border-zinc-800">
                    <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {user?.name}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                      {user?.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSelectTab("settings");
                    }}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Settings size={14} />
                    Profile &amp; Preferences
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        navItems={visibleNav}
        onNavigateTab={onSelectTab}
        onSelectInquiry={onOpenInquiry}
      />

      <Modal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        title="Keyboard Shortcuts"
        subtitle="Navigate the CRM faster with your keyboard"
        maxWidth="max-w-md"
      >
        <div className="space-y-3 text-sm">
          {[
            ["⌘K / Ctrl+K", "Open global search & command menu"],
            ["⌘⇧I / Ctrl+Shift+I", "Jump to All Inquiries"],
            ["⌘⇧P / Ctrl+Shift+P", "Jump to Lead Pipeline"],
            ["?", "Toggle this shortcuts help dialog"],
            ["Esc", "Close active modal, drawer, or search"],
          ].map(([keys, desc]) => (
            <div
              key={keys}
              className="flex items-center justify-between rounded-xl border border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800"
            >
              <span className="text-xs text-zinc-600 dark:text-zinc-300">
                {desc}
              </span>
              <kbd className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                {keys}
              </kbd>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default AdminLayout;
