import {
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  ClipboardList,
  FileClock,
  FileText,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X
} from "lucide-react";
import { useState } from "react";
import type { PageKey, Profile } from "../types";
import { pageAllowed } from "../utils/permissions";

const navItems: Array<{ key: PageKey; label: string; icon: React.ReactNode }> = [
  { key: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { key: "plans", label: "Monitoring Plans", icon: <ClipboardList size={18} /> },
  { key: "personnel-monitoring", label: "Personnel Monitoring", icon: <UserCheck size={18} /> },
  { key: "categories", label: "Categories", icon: <BookOpenCheck size={18} /> },
  { key: "template-builder", label: "Template Builder", icon: <ListChecks size={18} /> },
  { key: "calendar", label: "Schedule Calendar", icon: <CalendarDays size={18} /> },
  { key: "schedules", label: "Generated Schedules", icon: <FileClock size={18} /> },
  { key: "monthly-summary", label: "Monthly Summary", icon: <FileText size={18} /> },
  { key: "settings", label: "Company Settings", icon: <Settings size={18} /> },
  { key: "users", label: "User Management", icon: <Users size={18} /> },
  { key: "audit-logs", label: "Audit Logs", icon: <ScrollText size={18} /> }
];

const pageTitles: Record<PageKey, string> = {
  dashboard: "Dashboard",
  plans: "Monitoring Plans",
  "plan-create": "Create Monitoring Plan",
  "plan-edit": "Edit Monitoring Plan",
  "plan-view": "View Monitoring Plan",
  "personnel-monitoring": "Personnel Monitoring",
  categories: "Monitoring Categories",
  "template-builder": "Form Template Builder",
  calendar: "Schedule Calendar",
  schedules: "Generated Schedules",
  "monthly-summary": "Monthly Plan Summary",
  settings: "Company Settings",
  users: "User Management",
  "audit-logs": "Audit Logs"
};

function Sidebar({
  activePage,
  currentUser,
  navigate,
  onClose
}: {
  activePage: PageKey;
  currentUser: Profile;
  navigate: (page: PageKey) => void;
  onClose?: () => void;
}) {
  return (
    <aside className="flex h-full flex-col bg-navy-900 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-400 text-navy-900">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold text-sky-100">Food Safety</p>
            <h1 className="text-base font-bold">Plan Manager</h1>
          </div>
        </div>
        {onClose ? (
          <button onClick={onClose} className="rounded-lg p-2 text-white/80 hover:bg-white/10" aria-label="Close menu">
            <X size={18} />
          </button>
        ) : null}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems
          .filter((item) => pageAllowed(item.key, currentUser.role))
          .map((item) => (
            <button
              key={item.key}
              onClick={() => {
                navigate(item.key);
                onClose?.();
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
                activePage === item.key ? "bg-white text-navy-900" : "text-sky-50 hover:bg-white/10"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
      </nav>
      <div className="border-t border-white/10 p-4 text-xs text-sky-100">
        <p className="font-semibold">{currentUser.fullName}</p>
        <p className="mt-1">{currentUser.role}</p>
      </div>
    </aside>
  );
}

export function Layout({
  children,
  activePage,
  currentUser,
  navigate,
  logout
}: {
  children: React.ReactNode;
  activePage: PageKey;
  currentUser: Profile;
  navigate: (page: PageKey) => void;
  logout: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = pageTitles[activePage] || "Dashboard";

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block no-print">
        <Sidebar activePage={activePage} currentUser={currentUser} navigate={navigate} />
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-80 max-w-[84vw]">
            <Sidebar activePage={activePage} currentUser={currentUser} navigate={navigate} onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur no-print">
          <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
              <div>
                <h2 className="text-lg font-bold text-ink sm:text-xl">{title}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate("dashboard")}
                className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
              >
                <BarChart3 size={16} />
                Overview
              </button>
              <button
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
