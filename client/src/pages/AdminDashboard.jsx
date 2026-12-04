import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getTeamMembers } from "../api/authApi";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import AdminLayout from "../components/admin/AdminLayout";
import { SkeletonCard } from "../components/ui/Feedback";

const OverviewTab = lazy(() => import("../components/admin/OverviewTab"));
const InquiriesTab = lazy(() => import("../components/admin/InquiriesTab"));
const PipelineTab = lazy(() => import("../components/admin/PipelineTab"));
const FollowUpsTab = lazy(() => import("../components/admin/FollowUpsTab"));
const AnalyticsTab = lazy(() => import("../components/admin/AnalyticsTab"));
const TeamTab = lazy(() => import("../components/admin/TeamTab"));
const ActivityLogsTab = lazy(
  () => import("../components/admin/ActivityLogsTab"),
);
const SettingsTab = lazy(() => import("../components/admin/SettingsTab"));
const InquiryDetailDrawer = lazy(
  () => import("../components/admin/InquiryDetailDrawer"),
);

const TabFallback = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {Array.from({ length: 4 }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

const AdminDashboard = () => {
  useDocumentTitle("Lead Management CRM — FlowCRM", true);

  const { user, isAuthenticated, isAdminOrAbove, loading: authLoading } =
    useAuth();

  const [activeTab, setActiveTab] = useState("overview");
  const [inquiryFilters, setInquiryFilters] = useState({});
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [refreshSignal, setRefreshSignal] = useState(0);

  const loadTeam = () => {
    if (!isAuthenticated) return;
    getTeamMembers()
      .then(({ data }) => setTeamMembers(data.data || []))
      .catch(() => setTeamMembers([]));
  };

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    getTeamMembers()
      .then(({ data }) => {
        if (active) setTeamMembers(data.data || []);
      })
      .catch(() => {
        if (active) setTeamMembers([]);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-zinc-50 dark:bg-zinc-950">
        <Loader2 className="animate-spin text-indigo-600" size={28} />
        <p className="text-xs font-medium text-zinc-500">
          Verifying CRM session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleNavigateInquiries = (filtersObj = {}) => {
    setInquiryFilters(filtersObj);
    setActiveTab("inquiries");
  };

  const handleTabSelect = (tabId) => {
    if (tabId !== "inquiries") {
      setInquiryFilters({});
    }
    setActiveTab(tabId);
  };

  const triggerRefresh = () => setRefreshSignal((s) => s + 1);

  return (
    <AdminLayout
      activeTab={activeTab}
      onSelectTab={handleTabSelect}
      onOpenInquiry={(id) => setSelectedInquiryId(id)}
    >
      <Suspense fallback={<TabFallback />}>
        {activeTab === "overview" && (
          <OverviewTab
            onNavigateInquiries={handleNavigateInquiries}
            onOpenInquiry={(id) => setSelectedInquiryId(id)}
            onNavigateTab={handleTabSelect}
          />
        )}

        {activeTab === "inquiries" && (
          <InquiriesTab
            key={JSON.stringify(inquiryFilters)}
            initialFilters={inquiryFilters}
            teamMembers={teamMembers}
            onOpenInquiry={(id) => setSelectedInquiryId(id)}
            refreshSignal={refreshSignal}
          />
        )}

        {activeTab === "pipeline" && (
          <PipelineTab
            teamMembers={teamMembers}
            onOpenInquiry={(id) => setSelectedInquiryId(id)}
            refreshSignal={refreshSignal}
          />
        )}

        {activeTab === "followups" && (
          <FollowUpsTab
            teamMembers={teamMembers}
            onOpenInquiry={(id) => setSelectedInquiryId(id)}
            refreshSignal={refreshSignal}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsTab onNavigateInquiries={handleNavigateInquiries} />
        )}

        {activeTab === "team" && isAdminOrAbove && (
          <TeamTab onTeamChanged={loadTeam} />
        )}

        {activeTab === "logs" && isAdminOrAbove && (
          <ActivityLogsTab onOpenInquiry={(id) => setSelectedInquiryId(id)} />
        )}

        {activeTab === "settings" && <SettingsTab key={user?._id} />}

        {selectedInquiryId && (
          <InquiryDetailDrawer
            key={selectedInquiryId}
            inquiryId={selectedInquiryId}
            teamMembers={teamMembers}
            onClose={() => setSelectedInquiryId(null)}
            onMutated={triggerRefresh}
            onSelectInquiry={(id) => setSelectedInquiryId(id)}
          />
        )}
      </Suspense>
    </AdminLayout>
  );
};

export default AdminDashboard;
