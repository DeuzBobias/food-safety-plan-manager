import { Toasts } from "./components/Primitives";
import { Layout } from "./components/Layout";
import { useAppData } from "./context/AppDataContext";
import { AuditLogsPage } from "./pages/AuditLogsPage";
import { CalendarPage } from "./pages/CalendarPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { MonthlySummaryPage } from "./pages/MonthlySummaryPage";
import { PersonnelMonitoringPage } from "./pages/PersonnelMonitoringPage";
import { PlanDetailPage } from "./pages/PlanDetailPage";
import { PlanFormPage } from "./pages/PlanFormPage";
import { PlansPage } from "./pages/PlansPage";
import { SchedulesPage } from "./pages/SchedulesPage";
import { SettingsPage } from "./pages/SettingsPage";
import { TemplateBuilderPage } from "./pages/TemplateBuilderPage";
import { UsersPage } from "./pages/UsersPage";
import { pageAllowed } from "./utils/permissions";

function ActivePage() {
  const { activePage, selectedPlanId, currentUser } = useAppData();

  if (!currentUser || !pageAllowed(activePage, currentUser.role)) return <DashboardPage />;

  switch (activePage) {
    case "dashboard":
      return <DashboardPage />;
    case "plans":
      return <PlansPage />;
    case "plan-create":
      return <PlanFormPage mode="create" />;
    case "plan-edit":
      return <PlanFormPage mode="edit" planId={selectedPlanId} />;
    case "plan-view":
      return <PlanDetailPage planId={selectedPlanId} />;
    case "personnel-monitoring":
      return <PersonnelMonitoringPage />;
    case "categories":
      return <CategoriesPage />;
    case "template-builder":
      return <TemplateBuilderPage />;
    case "calendar":
      return <CalendarPage />;
    case "schedules":
      return <SchedulesPage />;
    case "monthly-summary":
      return <MonthlySummaryPage />;
    case "settings":
      return <SettingsPage />;
    case "users":
      return <UsersPage />;
    case "audit-logs":
      return <AuditLogsPage />;
    default:
      return <DashboardPage />;
  }
}

export default function App() {
  const { currentUser, activePage, navigate, logout, toasts, removeToast } = useAppData();

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        <Toasts toasts={toasts} onDismiss={removeToast} />
      </>
    );
  }

  return (
    <>
      <Layout activePage={activePage} currentUser={currentUser} navigate={navigate} logout={logout}>
        <ActivePage />
      </Layout>
      <Toasts toasts={toasts} onDismiss={removeToast} />
    </>
  );
}
