import { Archive, CalendarPlus, Copy, Download, Eye, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, EmptyState, Modal, SearchInput, StatusBadge, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { MonitoringPlan } from "../types";
import { downloadCsv } from "../utils/export";
import { formatDate, formatTime, monthNames } from "../utils/dates";
import { canArchivePlans, canCreatePlans, canDeletePlans, canEditPlan, canViewPlan } from "../utils/permissions";
import { nextScheduleForPlan } from "../utils/schedule";

const statuses = ["All", "Draft", "Pending Approval", "Active", "Inactive", "Archived"];
const frequencies = ["All", "Daily", "Weekly", "Monthly", "Specific Days", "Multiple Times Per Day", "Custom"];

export function PlansPage() {
  const {
    state,
    currentUser,
    navigate,
    duplicatePlan,
    setPlanStatus,
    deletePlan,
    generateSchedules,
    showToast
  } = useAppData();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [frequency, setFrequency] = useState("All");
  const [productLine, setProductLine] = useState("All");
  const [personnel, setPersonnel] = useState("All");
  const [verifier, setVerifier] = useState("All");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [confirm, setConfirm] = useState<{ title: string; body: string; action: () => void } | null>(null);

  const categoryName = (id: string) => state.categories.find((item) => item.id === id)?.name || "Unassigned";
  const profileName = (id?: string) => state.profiles.find((item) => item.id === id)?.fullName || "Unassigned";

  const filteredPlans = useMemo(() => {
    const term = search.toLowerCase();
    return state.plans
      .filter((plan) => (currentUser ? canViewPlan(currentUser, plan) : false))
      .filter((plan) => (category === "All" ? true : plan.categoryId === category))
      .filter((plan) => (status === "All" ? true : plan.status === status))
      .filter((plan) => (frequency === "All" ? true : plan.frequencyType === frequency))
      .filter((plan) => (productLine === "All" ? true : plan.productLine === productLine))
      .filter((plan) => (personnel === "All" ? true : plan.assignedPersonnelId === personnel))
      .filter((plan) => (verifier === "All" ? true : plan.verifierId === verifier))
      .filter((plan) => {
        const haystack = [
          plan.title,
          plan.location,
          plan.productLine,
          categoryName(plan.categoryId),
          profileName(plan.assignedPersonnelId),
          profileName(plan.verifierId)
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(term);
      });
  }, [category, currentUser, frequency, personnel, productLine, search, state.plans, status, verifier]);

  function exportPlans() {
    downloadCsv(
      "monitoring-plans.csv",
      filteredPlans.map((plan) => ({
        title: plan.title,
        category: categoryName(plan.categoryId),
        product_line: plan.productLine,
        location: plan.location,
        frequency: plan.frequencyType,
        assigned_personnel: profileName(plan.assignedPersonnelId),
        verifier: profileName(plan.verifierId),
        start_date: plan.startDate,
        end_date: plan.endDate,
        status: plan.status
      }))
    );
  }

  function generateForPlan(plan: MonitoringPlan) {
    if (plan.status !== "Active") {
      showToast({ type: "error", title: "Only active plans can generate schedules" });
      return;
    }
    generateSchedules(month, year, [plan.id], true);
  }

  function PlanActions({ plan }: { plan: MonitoringPlan }) {
    const nextDue = nextScheduleForPlan(state.schedules, plan.id);
    const canEdit = currentUser ? canEditPlan(currentUser, plan) : false;
    return (
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={() => navigate("plan-view", plan.id)}>
          <Eye size={15} />
          View
        </Button>
        {canEdit ? (
          <Button type="button" variant="secondary" onClick={() => navigate("plan-edit", plan.id)}>
            <Pencil size={15} />
            Edit
          </Button>
        ) : null}
        {currentUser && canCreatePlans(currentUser.role) ? (
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const id = duplicatePlan(plan.id);
                if (id) navigate("plan-edit", id);
              }}
            >
              <Copy size={15} />
              Duplicate
            </Button>
            <Button type="button" variant="secondary" onClick={() => generateForPlan(plan)}>
              <CalendarPlus size={15} />
              Generate
            </Button>
          </>
        ) : null}
        {currentUser && canArchivePlans(currentUser.role) && plan.status !== "Archived" ? (
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPlanStatus(plan.id, plan.status === "Active" ? "Inactive" : "Active")}
            >
              <Power size={15} />
              {plan.status === "Active" ? "Deactivate" : "Activate"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                setConfirm({
                  title: "Archive plan",
                  body: `Archive ${plan.title}? It will be hidden from active planning views.`,
                  action: () => setPlanStatus(plan.id, "Archived", `Archived plan: ${plan.title}`)
                })
              }
            >
              <Archive size={15} />
              Archive
            </Button>
          </>
        ) : null}
        {currentUser && canDeletePlans(currentUser.role) ? (
          <Button
            type="button"
            variant="danger"
            onClick={() =>
              setConfirm({
                title: "Delete plan",
                body: `Delete ${plan.title}? This also removes generated schedules and template fields for this plan.`,
                action: () => deletePlan(plan.id)
              })
            }
          >
            <Trash2 size={15} />
            Delete
          </Button>
        ) : null}
        <span className="sr-only">Next due {nextDue ? `${formatDate(nextDue.dueDate)} ${formatTime(nextDue.dueTime)}` : "not generated"}</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Manage PLAN-stage records that define monitoring requirements before execution.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={exportPlans}>
            <Download size={16} />
            Export CSV
          </Button>
          {currentUser && canCreatePlans(currentUser.role) ? (
            <Button type="button" onClick={() => navigate("plan-create")}>
              <Plus size={16} />
              Create Plan
            </Button>
          ) : null}
        </div>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search plans, people, areas" />
          <select value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}>
            <option value="All">All categories</option>
            {state.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select value={frequency} onChange={(event) => setFrequency(event.target.value)} className={inputClass}>
            {frequencies.map((item) => (
              <option key={item} value={item}>
                {item}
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
          <select value={personnel} onChange={(event) => setPersonnel(event.target.value)} className={inputClass}>
            <option value="All">All assigned personnel</option>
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
        </div>
      </Card>

      {filteredPlans.length ? (
        <>
          <Card className="hidden overflow-hidden xl:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Product line / area</th>
                    <th className="px-4 py-3">Frequency</th>
                    <th className="px-4 py-3">Assigned / verifier</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Next due</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPlans.map((plan) => {
                    const nextDue = nextScheduleForPlan(state.schedules, plan.id);
                    return (
                      <tr key={plan.id} className="align-top">
                        <td className="px-4 py-4">
                          <p className="font-bold text-ink">{plan.title}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            Created by {profileName(plan.createdBy)} on {formatDate(plan.createdAt.slice(0, 10))}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-slate-700">{categoryName(plan.categoryId)}</td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-700">{plan.productLine}</p>
                          <p className="text-xs text-slate-500">{plan.location || "No area set"}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-700">{plan.frequencyType}</p>
                          <p className="text-xs text-slate-500">{plan.frequencyDetails}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-700">{profileName(plan.assignedPersonnelId)}</p>
                          <p className="text-xs text-slate-500">Verifier: {profileName(plan.verifierId)}</p>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge value={plan.status} />
                        </td>
                        <td className="px-4 py-4 text-slate-700">{nextDue ? `${formatDate(nextDue.dueDate)} ${formatTime(nextDue.dueTime)}` : "Not generated"}</td>
                        <td className="px-4 py-4">
                          <PlanActions plan={plan} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-4 xl:hidden">
            {filteredPlans.map((plan) => {
              const nextDue = nextScheduleForPlan(state.schedules, plan.id);
              return (
                <Card key={plan.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-ink">{plan.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{categoryName(plan.categoryId)}</p>
                    </div>
                    <StatusBadge value={plan.status} />
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold text-slate-500">Product line</dt>
                      <dd className="text-slate-800">{plan.productLine}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">Frequency</dt>
                      <dd className="text-slate-800">{plan.frequencyDetails}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">Assigned</dt>
                      <dd className="text-slate-800">{profileName(plan.assignedPersonnelId)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">Next due</dt>
                      <dd className="text-slate-800">{nextDue ? `${formatDate(nextDue.dueDate)} ${formatTime(nextDue.dueTime)}` : "Not generated"}</dd>
                    </div>
                  </dl>
                  <div className="mt-4">
                    <PlanActions plan={plan} />
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <EmptyState title="No plans found" description="Adjust filters or create a monitoring plan for the selected planning scope." />
      )}

      {confirm ? (
        <Modal title={confirm.title} description={confirm.body} onClose={() => setConfirm(null)}>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                confirm.action();
                setConfirm(null);
              }}
            >
              Confirm
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
