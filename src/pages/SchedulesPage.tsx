import { CalendarPlus, Download, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, EmptyState, SearchInput, StatusBadge, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { MonitoringSchedule } from "../types";
import { formatDate, formatTime, monthNames } from "../utils/dates";
import { downloadCsv } from "../utils/export";

const statuses = ["All", "Upcoming", "Due Today", "Overdue", "Cancelled", "Completed Placeholder"];

function canSeeSchedule(schedule: MonitoringSchedule, role: string, userId: string): boolean {
  if (["Admin", "Owner / Top Management", "Production Manager"].includes(role)) return true;
  if (role === "Supervisor") return schedule.verifierId === userId;
  return schedule.assignedPersonnelId === userId;
}

export function SchedulesPage() {
  const { state, currentUser, generateSchedules, cancelSchedule, navigate } = useAppData();
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [status, setStatus] = useState("All");
  const [category, setCategory] = useState("All");
  const [personnel, setPersonnel] = useState("All");
  const [verifier, setVerifier] = useState("All");
  const [search, setSearch] = useState("");

  const categoryName = (id: string) => state.categories.find((item) => item.id === id)?.name || "Unassigned";
  const profileName = (id?: string) => state.profiles.find((item) => item.id === id)?.fullName || "Unassigned";
  const planTitle = (id: string) => state.plans.find((item) => item.id === id)?.title || "Plan not found";

  const schedules = useMemo(() => {
    const term = search.toLowerCase();
    return state.schedules
      .filter((schedule) => (currentUser ? canSeeSchedule(schedule, currentUser.role, currentUser.id) : false))
      .filter((schedule) => schedule.generatedForMonth === month && schedule.generatedForYear === year)
      .filter((schedule) => (status === "All" ? true : schedule.status === status))
      .filter((schedule) => (category === "All" ? true : schedule.categoryId === category))
      .filter((schedule) => (personnel === "All" ? true : schedule.assignedPersonnelId === personnel))
      .filter((schedule) => (verifier === "All" ? true : schedule.verifierId === verifier))
      .filter((schedule) =>
        [planTitle(schedule.planId), categoryName(schedule.categoryId), profileName(schedule.assignedPersonnelId), profileName(schedule.verifierId)]
          .join(" ")
          .toLowerCase()
          .includes(term)
      )
      .sort((a, b) => `${a.dueDate}${a.dueTime}`.localeCompare(`${b.dueDate}${b.dueTime}`));
  }, [category, currentUser, month, personnel, search, state.schedules, status, verifier, year]);

  function exportSchedules() {
    downloadCsv(
      "generated-monitoring-schedules.csv",
      schedules.map((schedule) => ({
        schedule_id: schedule.id,
        plan: planTitle(schedule.planId),
        category: categoryName(schedule.categoryId),
        due_date: schedule.dueDate,
        due_time: schedule.dueTime,
        assigned_personnel: profileName(schedule.assignedPersonnelId),
        verifier: profileName(schedule.verifierId),
        status: schedule.status,
        generated_for: `${schedule.generatedForMonth}/${schedule.generatedForYear}`
      }))
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Generated expected monitoring tasks for the selected planning month.</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={exportSchedules}>
            <Download size={16} />
            Export CSV
          </Button>
          <Button type="button" onClick={() => generateSchedules(month, year, undefined, true)}>
            <CalendarPlus size={16} />
            Regenerate Month
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search schedules" />
          <div className="grid grid-cols-2 gap-2">
            <select value={month} onChange={(event) => setMonth(Number(event.target.value))} className={inputClass}>
              {monthNames.map((name, index) => (
                <option key={name} value={index + 1}>
                  {name}
                </option>
              ))}
            </select>
            <input type="number" value={year} onChange={(event) => setYear(Number(event.target.value))} className={inputClass} />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}>
            <option value="All">All categories</option>
            {state.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select value={personnel} onChange={(event) => setPersonnel(event.target.value)} className={inputClass}>
            <option value="All">All personnel</option>
            {state.profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.fullName}
              </option>
            ))}
          </select>
          <select value={verifier} onChange={(event) => setVerifier(event.target.value)} className={inputClass}>
            <option value="All">All verifiers</option>
            {state.profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.fullName}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {schedules.length ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Assigned</th>
                  <th className="px-4 py-3">Verifier</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.map((schedule) => (
                  <tr key={schedule.id}>
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {formatDate(schedule.dueDate)} {formatTime(schedule.dueTime)}
                    </td>
                    <td className="px-4 py-4">
                      <button className="font-bold text-navy-700 hover:underline" onClick={() => navigate("plan-view", schedule.planId)}>
                        {planTitle(schedule.planId)}
                      </button>
                    </td>
                    <td className="px-4 py-4 text-slate-700">{categoryName(schedule.categoryId)}</td>
                    <td className="px-4 py-4 text-slate-700">{profileName(schedule.assignedPersonnelId)}</td>
                    <td className="px-4 py-4 text-slate-700">{profileName(schedule.verifierId)}</td>
                    <td className="px-4 py-4">
                      <StatusBadge value={schedule.status} />
                    </td>
                    <td className="px-4 py-4">
                      <Button type="button" variant="secondary" disabled={schedule.status === "Cancelled"} onClick={() => cancelSchedule(schedule.id)}>
                        <XCircle size={15} />
                        Cancel
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState title="No generated schedules" description="Generate expected schedules for the selected month and filters." />
      )}
    </div>
  );
}
