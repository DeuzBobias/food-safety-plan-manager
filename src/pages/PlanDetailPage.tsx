import { CalendarPlus, CheckCircle2, Pencil, RotateCcw } from "lucide-react";
import { Button, Card, StatusBadge } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import { formatDate, formatTime, monthNames } from "../utils/dates";
import { canApprovePlans, canEditPlan } from "../utils/permissions";

export function PlanDetailPage({ planId }: { planId?: string }) {
  const { state, currentUser, navigate, approvePlan, setPlanStatus, generateSchedules } = useAppData();
  const plan = state.plans.find((item) => item.id === planId);
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();

  if (!plan) return <Card className="p-6">Plan not found.</Card>;

  const category = state.categories.find((item) => item.id === plan.categoryId);
  const assigned = state.profiles.find((item) => item.id === plan.assignedPersonnelId);
  const verifier = state.profiles.find((item) => item.id === plan.verifierId);
  const approver = state.profiles.find((item) => item.id === plan.approverId);
  const fields = state.fields.filter((field) => field.planId === plan.id).sort((a, b) => a.sortOrder - b.sortOrder);
  const schedules = state.schedules
    .filter((schedule) => schedule.planId === plan.id)
    .sort((a, b) => `${a.dueDate}${a.dueTime}`.localeCompare(`${b.dueDate}${b.dueTime}`))
    .slice(0, 12);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge value={plan.status} />
            <StatusBadge value={plan.riskLevel} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-ink">{plan.title}</h2>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">{plan.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {currentUser && canEditPlan(currentUser, plan) ? (
            <Button type="button" variant="secondary" onClick={() => navigate("plan-edit", plan.id)}>
              <Pencil size={16} />
              Edit
            </Button>
          ) : null}
          {plan.status === "Pending Approval" && currentUser && canApprovePlans(currentUser.role) ? (
            <Button type="button" onClick={() => approvePlan(plan.id)}>
              <CheckCircle2 size={16} />
              Approve
            </Button>
          ) : null}
          {plan.status === "Archived" ? (
            <Button type="button" variant="secondary" onClick={() => setPlanStatus(plan.id, "Inactive", "Restored archived plan")}>
              <RotateCcw size={16} />
              Restore
            </Button>
          ) : null}
          <Button type="button" variant="secondary" onClick={() => generateSchedules(month, year, [plan.id], true)}>
            <CalendarPlus size={16} />
            Generate {monthNames[month - 1]}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <h3 className="text-lg font-bold text-ink">Plan Details</h3>
          <dl className="mt-5 grid gap-4 text-sm md:grid-cols-2">
            <div>
              <dt className="font-semibold text-slate-500">Category</dt>
              <dd className="mt-1 text-slate-900">{category?.name}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Product line</dt>
              <dd className="mt-1 text-slate-900">{plan.productLine}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Location / area</dt>
              <dd className="mt-1 text-slate-900">{plan.location || "-"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Equipment</dt>
              <dd className="mt-1 text-slate-900">{plan.equipment || "-"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Assigned personnel</dt>
              <dd className="mt-1 text-slate-900">{assigned?.fullName || "Unassigned"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Verifier / supervisor</dt>
              <dd className="mt-1 text-slate-900">{verifier?.fullName || "Unassigned"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Approver</dt>
              <dd className="mt-1 text-slate-900">{approver?.fullName || "-"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Department</dt>
              <dd className="mt-1 text-slate-900">{plan.department || "-"}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-5">
          <h3 className="text-lg font-bold text-ink">Schedule Rules</h3>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="font-semibold text-slate-500">Frequency</dt>
              <dd className="mt-1 text-slate-900">{plan.frequencyType}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Details</dt>
              <dd className="mt-1 text-slate-900">{plan.frequencyDetails}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Due times</dt>
              <dd className="mt-1 text-slate-900">{plan.dueTimes.length ? plan.dueTimes.map(formatTime).join(", ") : "Any time"}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Effective period</dt>
              <dd className="mt-1 text-slate-900">
                {formatDate(plan.startDate)} to {plan.endDate ? formatDate(plan.endDate) : "No end date"}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Standards and Instructions</h3>
        <div className="mt-4 grid gap-4 text-sm lg:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-bold text-slate-700">Required standard</p>
            <p className="mt-2 text-slate-600">{plan.requiredStandard}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-bold text-slate-700">Acceptance criteria</p>
            <p className="mt-2 text-slate-600">{plan.acceptanceCriteria || "-"}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-bold text-slate-700">Instructions</p>
            <p className="mt-2 text-slate-600">{plan.instructions || "-"}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-lg font-bold text-ink">Form Template Preview</h3>
          <div className="mt-4 space-y-3">
            {fields.map((field) => (
              <div key={field.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-800">{field.fieldLabel}</p>
                  <span className="text-xs font-semibold text-slate-500">{field.fieldType}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {field.isRequired ? "Required" : "Optional"}
                  {field.options.length ? ` - Options: ${field.options.join(", ")}` : ""}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-lg font-bold text-ink">Generated Schedule Sample</h3>
          <div className="mt-4 space-y-3">
            {schedules.map((schedule) => (
              <div key={schedule.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                <div>
                  <p className="font-semibold text-slate-800">
                    {formatDate(schedule.dueDate)} {formatTime(schedule.dueTime)}
                  </p>
                  <p className="text-xs text-slate-500">Verifier: {state.profiles.find((profile) => profile.id === schedule.verifierId)?.fullName}</p>
                </div>
                <StatusBadge value={schedule.status} />
              </div>
            ))}
            {!schedules.length ? <p className="text-sm text-slate-500">No schedules generated yet for this plan.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
