import {
  AlertTriangle,
  Archive,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileClock,
  FolderOpen,
  ShieldAlert
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, DashboardCard, StatusBadge } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import { formatDate, formatTime, isSameMonth, monthNames } from "../utils/dates";
import { nextScheduleForPlan } from "../utils/schedule";

const colors = ["#2563eb", "#0ea5e9", "#14b8a6", "#f59e0b", "#ef4444", "#64748b", "#8b5cf6"];

export function DashboardPage() {
  const { state, navigate } = useAppData();
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const plansThisMonth = state.plans.filter((plan) => isSameMonth(plan.createdAt.slice(0, 10), month, year)).length;
  const schedulesThisMonth = state.schedules.filter((schedule) => schedule.generatedForMonth === month && schedule.generatedForYear === year);
  const categoryLookup = new Map(state.categories.map((category) => [category.id, category.name]));
  const profileLookup = new Map(state.profiles.map((profile) => [profile.id, profile.fullName]));

  const plansByCategory = state.categories.map((category) => ({
    name: category.name.replace(" Record", ""),
    value: state.plans.filter((plan) => plan.categoryId === category.id).length
  }));
  const plansByFrequency = Array.from(new Set(state.plans.map((plan) => plan.frequencyType))).map((frequency) => ({
    name: frequency,
    value: state.plans.filter((plan) => plan.frequencyType === frequency).length
  }));
  const plansByStatus = Array.from(new Set(state.plans.map((plan) => plan.status))).map((status) => ({
    name: status,
    value: state.plans.filter((plan) => plan.status === status).length
  }));
  const monthlyTrend = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 6 + index, 1);
    const trendMonth = date.getMonth() + 1;
    const trendYear = date.getFullYear();
    return {
      name: monthNames[trendMonth - 1].slice(0, 3),
      tasks: state.schedules.filter((schedule) => schedule.generatedForMonth === trendMonth && schedule.generatedForYear === trendYear).length
    };
  });

  const upcoming = schedulesThisMonth
    .filter((schedule) => schedule.status === "Upcoming" || schedule.status === "Due Today")
    .sort((a, b) => `${a.dueDate}${a.dueTime}`.localeCompare(`${b.dueDate}${b.dueTime}`))
    .slice(0, 8);
  const needingCompletion = state.plans.filter((plan) => !plan.assignedPersonnelId || !plan.verifierId);
  const needingApproval = state.plans.filter((plan) => plan.status === "Pending Approval");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard label="Total monitoring plans" value={state.plans.length} icon={<ClipboardList size={20} />} />
        <DashboardCard label="Active plans" value={state.plans.filter((plan) => plan.status === "Active").length} icon={<CheckCircle2 size={20} />} />
        <DashboardCard label="Draft plans" value={state.plans.filter((plan) => plan.status === "Draft").length} icon={<FolderOpen size={20} />} />
        <DashboardCard label="Archived plans" value={state.plans.filter((plan) => plan.status === "Archived").length} icon={<Archive size={20} />} />
        <DashboardCard label="Scheduled this month" value={plansThisMonth} helper={`${monthNames[month - 1]} ${year}`} icon={<CalendarClock size={20} />} />
        <DashboardCard label="Expected tasks this month" value={schedulesThisMonth.length} icon={<FileClock size={20} />} />
        <DashboardCard label="Missing personnel" value={state.plans.filter((plan) => !plan.assignedPersonnelId).length} icon={<AlertTriangle size={20} />} />
        <DashboardCard label="Missing verifier" value={state.plans.filter((plan) => !plan.verifierId).length} icon={<ShieldAlert size={20} />} />
        <DashboardCard label="Active categories" value={state.categories.filter((category) => category.isActive).length} icon={<ClipboardList size={20} />} />
        <DashboardCard label="Upcoming schedules" value={upcoming.length} icon={<CalendarClock size={20} />} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Plans by category</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={plansByCategory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={70} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {plansByCategory.map((_, index) => (
                    <Cell key={index} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Monthly scheduled tasks trend</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="tasks" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Plans by frequency type</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={plansByFrequency} dataKey="value" nameKey="name" outerRadius={90} label>
                  {plansByFrequency.map((_, index) => (
                    <Cell key={index} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Plans by status</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={plansByStatus} dataKey="value" nameKey="name" outerRadius={90} label>
                  {plansByStatus.map((_, index) => (
                    <Cell key={index} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Upcoming monitoring schedules</h3>
          <div className="mt-4 space-y-3">
            {upcoming.map((schedule) => {
              const plan = state.plans.find((item) => item.id === schedule.planId);
              return (
                <button
                  key={schedule.id}
                  onClick={() => plan && navigate("plan-view", plan.id)}
                  className="flex w-full flex-col gap-2 rounded-xl border border-slate-200 p-3 text-left transition hover:border-navy-500 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-ink">{plan?.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {categoryLookup.get(schedule.categoryId)} - {profileLookup.get(schedule.assignedPersonnelId)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-600">
                      {formatDate(schedule.dueDate)} {formatTime(schedule.dueTime)}
                    </span>
                    <StatusBadge value={schedule.status} />
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Recently created plans</h3>
          <div className="mt-4 space-y-3">
            {state.plans
              .slice()
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .slice(0, 6)
              .map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => navigate("plan-view", plan.id)}
                  className="flex w-full flex-col gap-2 rounded-xl border border-slate-200 p-3 text-left transition hover:border-navy-500 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-ink">{plan.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {categoryLookup.get(plan.categoryId)} - next due{" "}
                      {nextScheduleForPlan(state.schedules, plan.id)?.dueDate
                        ? formatDate(nextScheduleForPlan(state.schedules, plan.id)?.dueDate)
                        : "not generated"}
                    </p>
                  </div>
                  <StatusBadge value={plan.status} />
                </button>
              ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Plans needing completion</h3>
          <div className="mt-4 space-y-3">
            {needingCompletion.map((plan) => (
              <button key={plan.id} onClick={() => navigate("plan-edit", plan.id)} className="w-full rounded-xl bg-amber-50 p-3 text-left text-sm">
                <span className="font-bold text-amber-900">{plan.title}</span>
                <span className="block text-amber-700">Assign personnel and verifier before activation.</span>
              </button>
            ))}
            {!needingCompletion.length ? <p className="text-sm text-slate-500">All plans have required assignments.</p> : null}
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="text-base font-bold text-ink">Plans needing approval</h3>
          <div className="mt-4 space-y-3">
            {needingApproval.map((plan) => (
              <button key={plan.id} onClick={() => navigate("plan-view", plan.id)} className="w-full rounded-xl bg-sky-50 p-3 text-left text-sm">
                <span className="font-bold text-navy-900">{plan.title}</span>
                <span className="block text-navy-700">{categoryLookup.get(plan.categoryId)}</span>
              </button>
            ))}
            {!needingApproval.length ? <p className="text-sm text-slate-500">No plans are waiting for approval.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
