import { useMemo, useState } from "react";
import { Button, Card, EmptyState, StatusBadge, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { MonitoringSchedule } from "../types";
import { dayNames, formatDate, formatTime, getMonthBounds, monthNames, toIsoDate } from "../utils/dates";

type CalendarView = "Month" | "Week" | "List";

function visibleToUser(schedule: MonitoringSchedule, role: string, userId: string): boolean {
  if (["Admin", "Owner / Top Management", "Production Manager"].includes(role)) return true;
  if (role === "Supervisor") return schedule.verifierId === userId;
  return schedule.assignedPersonnelId === userId;
}

export function CalendarPage() {
  const { state, currentUser, navigate } = useAppData();
  const [view, setView] = useState<CalendarView>("Month");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [category, setCategory] = useState("All");
  const [personnel, setPersonnel] = useState("All");
  const [verifier, setVerifier] = useState("All");
  const [productLine, setProductLine] = useState("All");
  const [status, setStatus] = useState("All");

  const planById = new Map(state.plans.map((plan) => [plan.id, plan]));
  const categoryName = (id: string) => state.categories.find((item) => item.id === id)?.name || "Unassigned";
  const profileName = (id?: string) => state.profiles.find((item) => item.id === id)?.fullName || "Unassigned";

  const schedules = useMemo(() => {
    return state.schedules
      .filter((schedule) => (currentUser ? visibleToUser(schedule, currentUser.role, currentUser.id) : false))
      .filter((schedule) => schedule.generatedForMonth === month && schedule.generatedForYear === year)
      .filter((schedule) => (category === "All" ? true : schedule.categoryId === category))
      .filter((schedule) => (personnel === "All" ? true : schedule.assignedPersonnelId === personnel))
      .filter((schedule) => (verifier === "All" ? true : schedule.verifierId === verifier))
      .filter((schedule) => (status === "All" ? true : schedule.status === status))
      .filter((schedule) => {
        const plan = planById.get(schedule.planId);
        return productLine === "All" ? true : plan?.productLine === productLine;
      })
      .sort((a, b) => `${a.dueDate}${a.dueTime}`.localeCompare(`${b.dueDate}${b.dueTime}`));
  }, [category, currentUser, month, personnel, productLine, state.schedules, status, verifier, year]);

  const monthCells = useMemo(() => {
    const { start, end } = getMonthBounds(month, year);
    const cells: Date[] = [];
    const cursor = new Date(start);
    cursor.setDate(cursor.getDate() - cursor.getDay());
    while (cursor <= end || cursor.getDay() !== 0) {
      cells.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return cells;
  }, [month, year]);

  const weekCells = useMemo(() => {
    const anchor = new Date(year, month - 1, 1);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(anchor);
      date.setDate(anchor.getDate() + index);
      return date;
    });
  }, [month, year]);

  function schedulesForDate(date: Date) {
    const iso = toIsoDate(date);
    return schedules.filter((schedule) => schedule.dueDate === iso);
  }

  function ScheduleChip({ schedule }: { schedule: MonitoringSchedule }) {
    const plan = planById.get(schedule.planId);
    return (
      <button
        onClick={() => navigate("plan-view", schedule.planId)}
        className="w-full rounded-lg bg-white p-2 text-left text-xs ring-1 ring-slate-200 transition hover:ring-navy-500"
      >
        <p className="font-bold text-slate-800">{formatTime(schedule.dueTime)}</p>
        <p className="mt-1 line-clamp-2 text-slate-600">{plan?.title}</p>
        <p className="mt-1 text-slate-500">{profileName(schedule.assignedPersonnelId)}</p>
      </button>
    );
  }

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="flex rounded-lg bg-slate-100 p-1">
            {(["Month", "Week", "List"] as CalendarView[]).map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold ${view === item ? "bg-white text-navy-700 shadow-sm" : "text-slate-600"}`}
              >
                {item}
              </button>
            ))}
          </div>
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
          <select value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}>
            <option value="All">All categories</option>
            {state.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}>
            <option value="All">All statuses</option>
            {["Upcoming", "Due Today", "Overdue", "Cancelled", "Completed Placeholder"].map((item) => (
              <option key={item} value={item}>
                {item}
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
          <select value={productLine} onChange={(event) => setProductLine(event.target.value)} className={inputClass}>
            <option value="All">All product lines</option>
            {state.companySettings.productLines.map((line) => (
              <option key={line} value={line}>
                {line}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {view === "Month" ? (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-bold uppercase tracking-wide text-slate-500">
            {dayNames.map((day) => (
              <div key={day} className="px-2 py-3">
                {day.slice(0, 3)}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-7">
            {monthCells.map((date) => {
              const daySchedules = schedulesForDate(date);
              const outside = date.getMonth() + 1 !== month;
              return (
                <div key={toIsoDate(date)} className={`min-h-36 border-b border-r border-slate-100 p-2 ${outside ? "bg-slate-50 text-slate-400" : "bg-white"}`}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-bold">{date.getDate()}</span>
                    {daySchedules.length ? <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-700">{daySchedules.length}</span> : null}
                  </div>
                  <div className="space-y-2">
                    {daySchedules.slice(0, 3).map((schedule) => (
                      <ScheduleChip key={schedule.id} schedule={schedule} />
                    ))}
                    {daySchedules.length > 3 ? <span className="text-xs font-semibold text-slate-500">+{daySchedules.length - 3} more</span> : null}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {view === "Week" ? (
        <div className="grid gap-4 lg:grid-cols-7">
          {weekCells.map((date) => {
            const daySchedules = schedulesForDate(date);
            return (
              <Card key={toIsoDate(date)} className="p-4">
                <p className="text-sm font-bold text-ink">{formatDate(toIsoDate(date))}</p>
                <p className="text-xs text-slate-500">{dayNames[date.getDay()]}</p>
                <div className="mt-4 space-y-2">
                  {daySchedules.map((schedule) => (
                    <ScheduleChip key={schedule.id} schedule={schedule} />
                  ))}
                  {!daySchedules.length ? <p className="text-xs text-slate-500">No planned tasks.</p> : null}
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

      {view === "List" ? (
        schedules.length ? (
          <div className="space-y-3">
            {schedules.map((schedule) => {
              const plan = planById.get(schedule.planId);
              return (
                <Card key={schedule.id} className="p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-bold text-ink">{plan?.title}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {categoryName(schedule.categoryId)} - {formatDate(schedule.dueDate)} {formatTime(schedule.dueTime)}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Assigned: {profileName(schedule.assignedPersonnelId)} - Verifier: {profileName(schedule.verifierId)}
                      </p>
                    </div>
                    <StatusBadge value={schedule.status} />
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No schedules in this view" description="Change filters or generate schedules for this period." />
        )
      ) : null}

      <div className="no-print">
        <Button type="button" variant="secondary" onClick={() => navigate("schedules")}>
          Manage generated schedules
        </Button>
      </div>
    </div>
  );
}
