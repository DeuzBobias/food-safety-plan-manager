import type { MonitoringPlan, MonitoringSchedule, ScheduleStatus } from "../types";
import { compareIsoDate, datesBetween, generatedId, getMonthBounds, todayIso, toIsoDate } from "./dates";

function planActiveInMonth(plan: MonitoringPlan, month: number, year: number): boolean {
  const { start, end } = getMonthBounds(month, year);
  const planStart = new Date(`${plan.startDate}T00:00:00`);
  const planEnd = plan.endDate ? new Date(`${plan.endDate}T00:00:00`) : undefined;
  return planStart <= end && (!planEnd || planEnd >= start);
}

function boundedMonthDates(plan: MonitoringPlan, month: number, year: number): Date[] {
  const { start, end } = getMonthBounds(month, year);
  const planStart = new Date(`${plan.startDate}T00:00:00`);
  const planEnd = plan.endDate ? new Date(`${plan.endDate}T00:00:00`) : end;
  const boundedStart = planStart > start ? planStart : start;
  const boundedEnd = planEnd < end ? planEnd : end;
  return datesBetween(boundedStart, boundedEnd);
}

export function scheduleStatusFor(dueDate: string): ScheduleStatus {
  const today = todayIso();
  const comparison = compareIsoDate(dueDate, today);
  if (comparison === 0) return "Due Today";
  if (comparison < 0) return "Overdue";
  return "Upcoming";
}

function pushSchedule(
  schedules: MonitoringSchedule[],
  plan: MonitoringPlan,
  date: Date,
  dueTime: string | undefined,
  generatedBy: string,
  month: number,
  year: number
): void {
  const dueDate = toIsoDate(date);
  schedules.push({
    id: generatedId("schedule"),
    planId: plan.id,
    categoryId: plan.categoryId,
    dueDate,
    dueTime,
    assignedPersonnelId: plan.assignedPersonnelId,
    verifierId: plan.verifierId,
    status: scheduleStatusFor(dueDate),
    generatedBy,
    generatedForMonth: month,
    generatedForYear: year,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
}

export function generateSchedulesForPlan(
  plan: MonitoringPlan,
  month: number,
  year: number,
  generatedBy: string
): MonitoringSchedule[] {
  if (plan.status !== "Active" || !planActiveInMonth(plan, month, year)) return [];
  const schedules: MonitoringSchedule[] = [];
  const dates = boundedMonthDates(plan, month, year);
  const dueTimes = plan.dueTimes.length ? plan.dueTimes : [undefined];

  const allowedDays = new Set(plan.daysOfWeek);
  const addForDates = (predicate: (date: Date) => boolean, times = dueTimes) => {
    dates.filter(predicate).forEach((date) => {
      times.forEach((time) => pushSchedule(schedules, plan, date, time, generatedBy, month, year));
    });
  };

  if (plan.frequencyType === "Daily") {
    addForDates((date) => !allowedDays.size || allowedDays.has(date.getDay()));
  }

  if (plan.frequencyType === "Weekly" || plan.frequencyType === "Specific Days") {
    addForDates((date) => (allowedDays.size ? allowedDays.has(date.getDay()) : date.getDay() === 0));
  }

  if (plan.frequencyType === "Monthly") {
    addForDates((date) => date.getDate() === (plan.dayOfMonth || 1));
  }

  if (plan.frequencyType === "Multiple Times Per Day") {
    addForDates((date) => !allowedDays.size || allowedDays.has(date.getDay()), dueTimes);
  }

  if (plan.frequencyType === "Custom") {
    if (plan.title.toLowerCase().includes("cleaning")) {
      addForDates(() => true, plan.dueTimes.length ? [plan.dueTimes[0]] : ["16:00"]);
      addForDates((date) => date.getDay() === 6, plan.dueTimes[1] ? [plan.dueTimes[1]] : ["13:00"]);
    } else {
      addForDates((date) => !allowedDays.size || allowedDays.has(date.getDay()));
    }
  }

  return schedules;
}

export function nextScheduleForPlan(schedules: MonitoringSchedule[], planId: string): MonitoringSchedule | undefined {
  const today = todayIso();
  return schedules
    .filter((schedule) => schedule.planId === planId && schedule.status !== "Cancelled")
    .filter((schedule) => compareIsoDate(schedule.dueDate, today) >= 0)
    .sort((a, b) => {
      const dateCompare = compareIsoDate(a.dueDate, b.dueDate);
      if (dateCompare !== 0) return dateCompare;
      return (a.dueTime || "").localeCompare(b.dueTime || "");
    })[0];
}
