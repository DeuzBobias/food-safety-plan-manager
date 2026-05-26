import jsPDF from "jspdf";
import type { CompanySettings, MonitoringCategory, MonitoringPlan, MonitoringSchedule, Profile } from "../types";
import { formatDate, formatTime, monthNames } from "./dates";

export function downloadCsv(filename: string, rows: Array<Record<string, string | number | undefined>>): void {
  const headers = Object.keys(rows[0] || {});
  const escape = (value: string | number | undefined) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [headers.join(","), ...rows.map((row) => headers.map((header) => escape(row[header])).join(","))].join(
    "\n"
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportMonthlySummaryPdf(params: {
  company: CompanySettings;
  month: number;
  year: number;
  plans: MonitoringPlan[];
  schedules: MonitoringSchedule[];
  categories: MonitoringCategory[];
  profiles: Profile[];
  preparedBy: string;
}): void {
  const { company, month, year, plans, schedules, categories, profiles, preparedBy } = params;
  const doc = new jsPDF();
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name || "Unassigned";
  const profileName = (id: string) => profiles.find((profile) => profile.id === id)?.fullName || "Unassigned";
  const period = `${monthNames[month - 1]} 1-${new Date(year, month, 0).getDate()}, ${year}`;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(company.companyName, 14, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(company.businessName, 14, 22);
  doc.text(company.address, 14, 28);
  doc.text(`TIN: ${company.tin}`, 14, 34);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Monthly Monitoring Plan Summary", 14, 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Period covered: ${period}`, 14, 53);
  doc.text(`Prepared by: ${preparedBy}`, 14, 59);

  let y = 72;
  doc.setFont("helvetica", "bold");
  doc.text("Plan Summary", 14, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  plans.slice(0, 10).forEach((plan, index) => {
    doc.text(`${index + 1}. ${plan.title}`, 14, y);
    doc.text(categoryName(plan.categoryId), 88, y);
    doc.text(plan.frequencyType, 145, y);
    y += 6;
  });

  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text("Category Summary", 14, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  categories.forEach((category) => {
    const count = plans.filter((plan) => plan.categoryId === category.id).length;
    doc.text(`${category.name}: ${count} plan(s)`, 14, y);
    y += 6;
  });

  y += 5;
  doc.setFont("helvetica", "bold");
  doc.text("Schedule Summary", 14, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  schedules.slice(0, 12).forEach((schedule) => {
    const plan = plans.find((item) => item.id === schedule.planId);
    doc.text(`${formatDate(schedule.dueDate)} ${formatTime(schedule.dueTime)} - ${plan?.title || "Plan"}`, 14, y);
    doc.text(profileName(schedule.assignedPersonnelId), 130, y);
    y += 6;
  });

  doc.setDrawColor(180);
  doc.line(14, 258, 74, 258);
  doc.line(84, 258, 144, 258);
  doc.line(154, 258, 204, 258);
  doc.setFontSize(9);
  doc.text("Prepared by", 28, 265);
  doc.text("Reviewed by", 98, 265);
  doc.text("Approved by", 166, 265);
  doc.save(`Monthly Monitoring Plan Summary - ${monthNames[month - 1]} ${year}.pdf`);
}
