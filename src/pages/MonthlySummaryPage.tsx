import { Download, FileText, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, StatusBadge, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import { formatDate, formatTime, monthNames } from "../utils/dates";
import { downloadCsv, exportMonthlySummaryPdf } from "../utils/export";

export function MonthlySummaryPage() {
  const { state, currentUser } = useAppData();
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const daysInMonth = new Date(year, month, 0).getDate();
  const periodStart = `${year}-${String(month).padStart(2, "0")}-01`;
  const periodEnd = `${year}-${String(month).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;
  const schedules = state.schedules.filter((schedule) => schedule.generatedForMonth === month && schedule.generatedForYear === year);
  const activePlans = state.plans.filter((plan) => plan.status === "Active");
  const plansMissingSchedules = activePlans.filter((plan) => !schedules.some((schedule) => schedule.planId === plan.id));
  const plansRequiringApproval = state.plans.filter((plan) => plan.status === "Pending Approval");
  const criticalPlans = activePlans.filter((plan) => plan.riskLevel === "Critical" || plan.riskLevel === "High");

  const categoryRows = state.categories.map((category) => ({
    category,
    plans: activePlans.filter((plan) => plan.categoryId === category.id).length,
    schedules: schedules.filter((schedule) => schedule.categoryId === category.id).length
  }));

  const assignedPeople = useMemo(
    () =>
      Array.from(new Set(activePlans.map((plan) => plan.assignedPersonnelId).filter(Boolean))).map((id) => ({
        id,
        name: state.profiles.find((profile) => profile.id === id)?.fullName || "Unassigned",
        count: activePlans.filter((plan) => plan.assignedPersonnelId === id).length
      })),
    [activePlans, state.profiles]
  );

  const verifiers = useMemo(
    () =>
      Array.from(new Set(activePlans.map((plan) => plan.verifierId).filter(Boolean))).map((id) => ({
        id,
        name: state.profiles.find((profile) => profile.id === id)?.fullName || "Unassigned",
        count: activePlans.filter((plan) => plan.verifierId === id).length
      })),
    [activePlans, state.profiles]
  );

  function exportCsv() {
    downloadCsv(
      "monthly-monitoring-plan-summary.csv",
      activePlans.map((plan) => ({
        period: `${monthNames[month - 1]} ${year}`,
        title: plan.title,
        category: state.categories.find((category) => category.id === plan.categoryId)?.name,
        product_line: plan.productLine,
        assigned_personnel: state.profiles.find((profile) => profile.id === plan.assignedPersonnelId)?.fullName,
        verifier: state.profiles.find((profile) => profile.id === plan.verifierId)?.fullName,
        frequency: plan.frequencyDetails,
        expected_schedules: schedules.filter((schedule) => schedule.planId === plan.id).length
      }))
    );
  }

  function exportPdf() {
    exportMonthlySummaryPdf({
      company: state.companySettings,
      month,
      year,
      plans: activePlans,
      schedules,
      categories: state.categories,
      profiles: state.profiles,
      preparedBy: currentUser?.fullName || state.companySettings.defaultPreparedBy
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between no-print">
        <div className="grid grid-cols-2 gap-2 sm:w-80">
          <select value={month} onChange={(event) => setMonth(Number(event.target.value))} className={inputClass}>
            {monthNames.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
          <input type="number" value={year} onChange={(event) => setYear(Number(event.target.value))} className={inputClass} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={exportCsv}>
            <Download size={16} />
            Export CSV
          </Button>
          <Button type="button" variant="secondary" onClick={exportPdf}>
            <FileText size={16} />
            Export PDF
          </Button>
          <Button type="button" onClick={() => window.print()}>
            <Printer size={16} />
            Print
          </Button>
        </div>
      </div>

      <Card className="print-surface p-6">
        <div className="border-b border-slate-200 pb-5">
          <p className="text-sm font-semibold text-slate-500">{state.companySettings.companyName}</p>
          <h2 className="mt-1 text-2xl font-bold text-ink">Monthly Monitoring Plan Summary</h2>
          <p className="mt-2 text-sm text-slate-600">
            {state.companySettings.businessName} - {state.companySettings.address}
          </p>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <span className="font-semibold text-slate-500">Period covered</span>
              <p className="text-slate-900">
                {formatDate(periodStart)} to {formatDate(periodEnd)}
              </p>
            </div>
            <div>
              <span className="font-semibold text-slate-500">Prepared by</span>
              <p className="text-slate-900">{currentUser?.fullName || state.companySettings.defaultPreparedBy}</p>
            </div>
            <div>
              <span className="font-semibold text-slate-500">Product lines</span>
              <p className="text-slate-900">{state.companySettings.productLines.join(", ")}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-500">Active categories</p>
            <p className="mt-2 text-2xl font-bold text-ink">{state.categories.filter((category) => category.isActive).length}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-500">Active plans</p>
            <p className="mt-2 text-2xl font-bold text-ink">{activePlans.length}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-500">Expected schedules</p>
            <p className="mt-2 text-2xl font-bold text-ink">{schedules.length}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-500">Approval queue</p>
            <p className="mt-2 text-2xl font-bold text-ink">{plansRequiringApproval.length}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <section>
            <h3 className="text-lg font-bold text-ink">Plan Summary Table</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Plan</th>
                    <th className="px-3 py-2">Risk</th>
                    <th className="px-3 py-2">Schedules</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activePlans.map((plan) => (
                    <tr key={plan.id}>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-slate-800">{plan.title}</p>
                        <p className="text-xs text-slate-500">{plan.frequencyDetails}</p>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge value={plan.riskLevel} />
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-800">{schedules.filter((schedule) => schedule.planId === plan.id).length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="text-lg font-bold text-ink">Category Summary</h3>
            <div className="mt-3 space-y-3">
              {categoryRows.map((row) => (
                <div key={row.category.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-bold text-slate-800">{row.category.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {row.plans} active plan(s), {row.schedules} expected schedule(s)
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <section>
            <h3 className="text-lg font-bold text-ink">Assigned Personnel</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {assignedPeople.map((person) => (
                <div key={person.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-800">{person.name}</p>
                  <p className="text-sm text-slate-500">{person.count} plan assignment(s)</p>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h3 className="text-lg font-bold text-ink">Verifiers</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {verifiers.map((person) => (
                <div key={person.id} className="rounded-xl border border-slate-200 p-3">
                  <p className="font-semibold text-slate-800">{person.name}</p>
                  <p className="text-sm text-slate-500">{person.count} verifier assignment(s)</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-3">
          <section className="rounded-xl bg-red-50 p-4">
            <h3 className="font-bold text-red-900">Upcoming critical plans</h3>
            <div className="mt-3 space-y-2 text-sm text-red-800">
              {criticalPlans.slice(0, 6).map((plan) => (
                <p key={plan.id}>{plan.title}</p>
              ))}
            </div>
          </section>
          <section className="rounded-xl bg-amber-50 p-4">
            <h3 className="font-bold text-amber-900">Plans missing schedules</h3>
            <div className="mt-3 space-y-2 text-sm text-amber-800">
              {plansMissingSchedules.map((plan) => (
                <p key={plan.id}>{plan.title}</p>
              ))}
              {!plansMissingSchedules.length ? <p>All active plans have generated schedules for the month.</p> : null}
            </div>
          </section>
          <section className="rounded-xl bg-sky-50 p-4">
            <h3 className="font-bold text-navy-900">Plans requiring approval</h3>
            <div className="mt-3 space-y-2 text-sm text-navy-800">
              {plansRequiringApproval.map((plan) => (
                <p key={plan.id}>{plan.title}</p>
              ))}
              {!plansRequiringApproval.length ? <p>No pending plan approvals.</p> : null}
            </div>
          </section>
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-bold text-ink">Schedule Summary</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Due</th>
                  <th className="px-3 py-2">Plan</th>
                  <th className="px-3 py-2">Assigned</th>
                  <th className="px-3 py-2">Verifier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.slice(0, 20).map((schedule) => {
                  const plan = state.plans.find((item) => item.id === schedule.planId);
                  return (
                    <tr key={schedule.id}>
                      <td className="px-3 py-3">
                        {formatDate(schedule.dueDate)} {formatTime(schedule.dueTime)}
                      </td>
                      <td className="px-3 py-3">{plan?.title}</td>
                      <td className="px-3 py-3">{state.profiles.find((profile) => profile.id === schedule.assignedPersonnelId)?.fullName}</td>
                      <td className="px-3 py-3">{state.profiles.find((profile) => profile.id === schedule.verifierId)?.fullName}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-10 grid gap-10 text-center text-sm font-semibold text-slate-600 sm:grid-cols-3">
          <div className="border-t border-slate-300 pt-3">Prepared by</div>
          <div className="border-t border-slate-300 pt-3">Reviewed by</div>
          <div className="border-t border-slate-300 pt-3">Approved by</div>
        </div>
      </Card>
    </div>
  );
}
