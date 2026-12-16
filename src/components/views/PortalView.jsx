import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Activity,
  BarChart3,
  Bell,
  CalendarCheck,
  Package,
  ShieldCheck,
  Siren
} from "lucide-react";
import { PortalAdminTab } from "../portal/PortalAdminTab";
import { PortalAnalyticsTab } from "../portal/PortalAnalyticsTab";
import { PortalAppointmentsTab } from "../portal/PortalAppointmentsTab";
import { PortalDispatchTab } from "../portal/PortalDispatchTab";
import { PortalInventoryTab } from "../portal/PortalInventoryTab";
import { PortalProfileTab } from "../portal/PortalProfileTab";
function PortalView({
  initialTab = "analytics",
  user,
  usersList,
  donors,
  requests,
  bloodBanks,
  batches,
  transactions,
  appointments,
  records,
  notifications,
  feedbackList,
  volunteers,
  auditLogs,
  onOpenLogin,
  onRequestBlood,
  onContactDonor,
  onOpenCertificate,
  onAddBatch,
  onVerifyBatch,
  onIssueBatchUnits,
  onQuarantineBatch,
  onBookAppointment,
  onUpdateAppointmentStatus,
  onRescheduleAppointment,
  onUpdateRequestLifecycle,
  onVerifyRequest,
  onVerifyDonor,
  onVerifyBank,
  onChangeUserRole,
  onModerateFeedback,
  onUpdateProfile,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onActivateDemoAdmin,
  onActivateDemoStaff,
  onNotifyCsvExport
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const canManageStaff = user?.role === "Administrator" || user?.role === "Blood Bank Staff" || user?.role === "coordinator";
  const canAdmin = user?.role === "Administrator" || user?.role === "coordinator";
  const tabs = [
    { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
    { id: "inventory", label: "Blood Bank Inventory", icon: Package },
    { id: "appointments", label: "Appointments", icon: CalendarCheck },
    { id: "dispatch", label: "Dispatch & Matching", icon: Siren },
    { id: "admin", label: "Admin & Audit Logs", icon: ShieldCheck },
    { id: "profile", label: "Inbox & Profile", icon: Bell, badge: unreadNotifications }
  ];
  return <div className="space-y-6 pb-8">
      {
    /* Management Hub Header */
  }
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-3">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            BloodCare Operations Workspace
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-[#e60000]" aria-hidden="true" />
            Management &amp; Analytics Hub
          </h1>
          <p className="text-xs sm:text-sm text-[#8b95a5] mt-1">
            {user ? `Signed in as ${user.name} \xB7 Role: ${user.role}` : "Viewing public operations metrics \xB7 Sign in or launch a staff/admin role to manage inventory & verifications."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!canManageStaff && <button
    type="button"
    onClick={onActivateDemoStaff}
    className="h-9 px-3.5 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/55 text-xs font-semibold text-white cursor-pointer"
  >
              Demo Staff Access
            </button>}
          {!canAdmin && <button
    type="button"
    onClick={onActivateDemoAdmin}
    className="h-9 px-3.5 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/55 text-xs font-semibold text-[#ff6b6b] cursor-pointer"
  >
              Demo Admin Access
            </button>}
          {!user && <button
    type="button"
    onClick={onOpenLogin}
    className="btn-sheen h-9 px-4 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
  >
              Account Login
            </button>}
        </div>
      </section>

      {
    /* Tab Navigation Bar */
  }
      <nav
    aria-label="Management portal tabs"
    className="flex flex-wrap gap-1.5 bg-[#12161f] border border-[#1e2533] p-1.5 rounded-2xl"
  >
        {tabs.map((tab) => {
    const Icon = tab.icon;
    const isActive = activeTab === tab.id;
    return <button
      key={tab.id}
      type="button"
      onClick={() => setActiveTab(tab.id)}
      className={`relative px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${isActive ? "on-dark text-white" : "text-[#9ca3af] hover:text-white"}`}
    >
              {isActive && <motion.span
      layoutId="portalWorkspaceTab"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 rounded-xl bg-[#e60000]"
    />}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {tab.label}
                {typeof tab.badge === "number" && tab.badge > 0 && <span className="font-mono-tabular text-[10px] px-1.5 py-0.2 rounded bg-black/35 text-white">
                    {tab.badge}
                  </span>}
              </span>
            </button>;
  })}
      </nav>

      {
    /* Active Workspace Tab */
  }
      {activeTab === "analytics" && <PortalAnalyticsTab
    donors={donors}
    requests={requests}
    batches={batches}
    appointments={appointments}
    records={records}
    bloodBanks={bloodBanks}
    usersCount={Math.max(usersList.length, donors.length)}
    onNotifyCsvExport={onNotifyCsvExport}
  />}

      {activeTab === "inventory" && <PortalInventoryTab
    batches={batches}
    transactions={transactions}
    bloodBanks={bloodBanks}
    canManage={canManageStaff}
    onAddBatch={onAddBatch}
    onVerifyBatch={onVerifyBatch}
    onIssueBatchUnits={onIssueBatchUnits}
    onQuarantineBatch={onQuarantineBatch}
  />}

      {activeTab === "appointments" && <PortalAppointmentsTab
    appointments={appointments}
    bloodBanks={bloodBanks}
    user={user}
    canStaffManage={canManageStaff}
    records={records}
    onBookAppointment={onBookAppointment}
    onUpdateStatus={onUpdateAppointmentStatus}
    onReschedule={onRescheduleAppointment}
    onOpenCertificate={onOpenCertificate}
  />}

      {activeTab === "dispatch" && <PortalDispatchTab
    requests={requests}
    donors={donors}
    canAdminVerify={canAdmin}
    onUpdateLifecycle={onUpdateRequestLifecycle}
    onVerifyRequest={onVerifyRequest}
    onContactDonor={onContactDonor}
    onRequestBlood={onRequestBlood}
  />}

      {activeTab === "admin" && <PortalAdminTab
    currentUser={user}
    usersList={usersList}
    donors={donors}
    bloodBanks={bloodBanks}
    records={records}
    feedbackList={feedbackList}
    volunteers={volunteers}
    auditLogs={auditLogs}
    onVerifyDonor={onVerifyDonor}
    onVerifyBank={onVerifyBank}
    onChangeUserRole={onChangeUserRole}
    onModerateFeedback={onModerateFeedback}
    onOpenCertificate={onOpenCertificate}
    onActivateDemoAdmin={onActivateDemoAdmin}
  />}

      {activeTab === "profile" && <PortalProfileTab
    user={user}
    notifications={notifications}
    onOpenLogin={onOpenLogin}
    onUpdateProfile={onUpdateProfile}
    onMarkNotificationRead={onMarkNotificationRead}
    onMarkAllNotificationsRead={onMarkAllNotificationsRead}
  />}
    </div>;
}
export {
  PortalView
};
