import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, FormLabel, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { FieldType, FrequencyType, MonitoringPlan, RiskLevel, TemplateField } from "../types";
import { dayNames, generatedId, todayIso } from "../utils/dates";
import { canApprovePlans } from "../utils/permissions";

const fieldTypes: FieldType[] = [
  "Text",
  "Number",
  "Date",
  "Time",
  "Temperature",
  "Select",
  "Multi-select",
  "Checkbox",
  "Long text / remarks",
  "File upload placeholder"
];

const frequencies: FrequencyType[] = ["Daily", "Weekly", "Monthly", "Specific Days", "Multiple Times Per Day", "Custom"];
const riskLevels: RiskLevel[] = ["Low", "Medium", "High", "Critical"];

type PlanDraft = Omit<MonitoringPlan, "dueTimes" | "daysOfWeek"> & {
  dueTimesText: string;
  daysOfWeek: number[];
};

function createField(sortOrder: number): TemplateField {
  return {
    id: generatedId("field"),
    fieldLabel: "",
    fieldType: "Text",
    isRequired: true,
    placeholder: "",
    helpText: "",
    options: [],
    validationRules: {},
    sortOrder,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function planToDraft(plan: MonitoringPlan): PlanDraft {
  return {
    ...plan,
    dueTimesText: plan.dueTimes.join(", ")
  };
}

export function PlanFormPage({ mode, planId }: { mode: "create" | "edit"; planId?: string }) {
  const { state, currentUser, addPlan, updatePlan, navigate, showToast } = useAppData();
  const selectedPlan = state.plans.find((plan) => plan.id === planId);
  const firstCategory = state.categories.find((category) => category.isActive) || state.categories[0];
  const categoryFields = firstCategory?.defaultTemplate || [];
  const initialPlan = useMemo<PlanDraft>(() => {
    if (mode === "edit" && selectedPlan) return planToDraft(selectedPlan);
    return {
      id: generatedId("plan"),
      categoryId: firstCategory?.id || "",
      title: "",
      description: "",
      productLine: state.companySettings.productLines[0] || "",
      location: "",
      equipment: "",
      department: "",
      assignedPersonnelId: "",
      assignedRole: firstCategory?.defaultAssignedRole || "",
      verifierId: "",
      approverId: "",
      frequencyType: firstCategory?.defaultFrequencyType || "Daily",
      frequencyDetails: firstCategory?.defaultFrequencyDetails || "",
      dueTimesText: "",
      daysOfWeek: [],
      dayOfMonth: undefined,
      startDate: todayIso(),
      endDate: "",
      requiredStandard: firstCategory?.defaultRequiredStandard || "",
      acceptanceCriteria: "",
      instructions: "",
      riskLevel: "Medium",
      status: "Draft",
      createdBy: currentUser?.id || "profile_admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }, [currentUser?.id, firstCategory, mode, selectedPlan, state.companySettings.productLines]);

  const [draft, setDraft] = useState<PlanDraft>(initialPlan);
  const [fields, setFields] = useState<TemplateField[]>(() => {
    if (mode === "edit" && selectedPlan) return state.fields.filter((field) => field.planId === selectedPlan.id).sort((a, b) => a.sortOrder - b.sortOrder);
    return categoryFields.map((field, index) => ({ ...field, id: generatedId("field"), sortOrder: index + 1 }));
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const category = state.categories.find((item) => item.id === draft.categoryId);
  const archived = selectedPlan?.status === "Archived";

  function setValue<K extends keyof PlanDraft>(key: K, value: PlanDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleCategoryChange(categoryId: string) {
    const nextCategory = state.categories.find((item) => item.id === categoryId);
    setDraft((current) => ({
      ...current,
      categoryId,
      assignedRole: nextCategory?.defaultAssignedRole || current.assignedRole,
      frequencyType: nextCategory?.defaultFrequencyType || current.frequencyType,
      frequencyDetails: nextCategory?.defaultFrequencyDetails || current.frequencyDetails,
      requiredStandard: nextCategory?.defaultRequiredStandard || current.requiredStandard
    }));
    if (mode === "create" && nextCategory) {
      setFields(nextCategory.defaultTemplate.map((field, index) => ({ ...field, id: generatedId("field"), sortOrder: index + 1 })));
    }
  }

  function updateField(index: number, patch: Partial<TemplateField>) {
    setFields((current) => current.map((field, currentIndex) => (currentIndex === index ? { ...field, ...patch } : field)));
  }

  function moveField(index: number, direction: -1 | 1) {
    setFields((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((field, order) => ({ ...field, sortOrder: order + 1 }));
    });
  }

  function validate(targetStatus: MonitoringPlan["status"]) {
    const nextErrors: Record<string, string> = {};
    if (!draft.title.trim()) nextErrors.title = "Plan title is required.";
    if (!draft.categoryId) nextErrors.categoryId = "Category is required.";
    if (!draft.productLine) nextErrors.productLine = "Product line is required.";
    if (!draft.assignedPersonnelId) nextErrors.assignedPersonnelId = "Assigned personnel is required.";
    if (!draft.verifierId) nextErrors.verifierId = "Verifier is required.";
    if (!draft.startDate) nextErrors.startDate = "Start date is required.";
    if (!draft.frequencyType) nextErrors.frequencyType = "Frequency type is required.";
    if (draft.frequencyType === "Multiple Times Per Day" && !draft.dueTimesText.trim()) {
      nextErrors.dueTimesText = "Multiple-times-per-day plans require at least one due time.";
    }
    if (draft.endDate && draft.startDate && draft.endDate < draft.startDate) nextErrors.endDate = "End date cannot be earlier than start date.";
    if (!draft.requiredStandard.trim()) nextErrors.requiredStandard = "Required standard is required.";
    if (!fields.length || fields.some((field) => !field.fieldLabel.trim())) nextErrors.fields = "At least one complete form template field is required.";
    if (targetStatus === "Active" && (!draft.assignedPersonnelId || !draft.verifierId)) nextErrors.status = "Only complete plans can be activated.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function savePlan(targetStatus: MonitoringPlan["status"], action: string) {
    const resolvedStatus = targetStatus === "Active" && currentUser && !canApprovePlans(currentUser.role) ? "Pending Approval" : targetStatus;
    if (!validate(resolvedStatus)) {
      showToast({ type: "error", title: "Review the form", description: "Some required planning fields need attention." });
      return;
    }
    setSaving(true);
    const dueTimes = draft.dueTimesText
      .split(",")
      .map((time) => time.trim())
      .filter(Boolean);
    const payload: MonitoringPlan = {
      ...draft,
      status: resolvedStatus,
      dueTimes,
      endDate: draft.endDate || undefined,
      dayOfMonth: draft.dayOfMonth ? Number(draft.dayOfMonth) : undefined,
      approvedBy: resolvedStatus === "Active" ? currentUser?.id : draft.approvedBy,
      approvedAt: resolvedStatus === "Active" ? new Date().toISOString() : draft.approvedAt,
      updatedAt: new Date().toISOString()
    };
    if (mode === "create") addPlan(payload, fields, action);
    else updatePlan(payload, fields, action);
    setSaving(false);
    navigate("plans");
  }

  if (mode === "edit" && !selectedPlan) {
    return <Card className="p-6">Plan not found.</Card>;
  }

  return (
    <form className="space-y-6" onSubmit={(event) => event.preventDefault()}>
      {archived ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
          Archived plans cannot be edited unless restored.
        </div>
      ) : null}

      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Basic Information</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <FormLabel label="Plan title" error={errors.title}>
            <input disabled={archived} value={draft.title} onChange={(event) => setValue("title", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Monitoring category" error={errors.categoryId}>
            <select disabled={archived} value={draft.categoryId} onChange={(event) => handleCategoryChange(event.target.value)} className={inputClass}>
              {state.categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </FormLabel>
          <FormLabel label="Description">
            <textarea disabled={archived} value={draft.description} onChange={(event) => setValue("description", event.target.value)} className={inputClass} rows={3} />
          </FormLabel>
          <FormLabel label="Product line" error={errors.productLine}>
            <select disabled={archived} value={draft.productLine} onChange={(event) => setValue("productLine", event.target.value)} className={inputClass}>
              <option value="">Select product line</option>
              {state.companySettings.productLines.map((line) => (
                <option key={line} value={line}>
                  {line}
                </option>
              ))}
            </select>
          </FormLabel>
          <FormLabel label="Location / area">
            <input disabled={archived} value={draft.location} onChange={(event) => setValue("location", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Equipment involved, optional">
            <input disabled={archived} value={draft.equipment || ""} onChange={(event) => setValue("equipment", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Department or section, optional">
            <input disabled={archived} value={draft.department || ""} onChange={(event) => setValue("department", event.target.value)} className={inputClass} />
          </FormLabel>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Assignment</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <FormLabel label="Assigned personnel" error={errors.assignedPersonnelId}>
            <select disabled={archived} value={draft.assignedPersonnelId} onChange={(event) => setValue("assignedPersonnelId", event.target.value)} className={inputClass}>
              <option value="">Select personnel</option>
              {state.profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.fullName} - {profile.position}
                </option>
              ))}
            </select>
          </FormLabel>
          <FormLabel label="Assigned role">
            <input disabled={archived} value={draft.assignedRole} onChange={(event) => setValue("assignedRole", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Verifier / supervisor" error={errors.verifierId}>
            <select disabled={archived} value={draft.verifierId} onChange={(event) => setValue("verifierId", event.target.value)} className={inputClass}>
              <option value="">Select verifier</option>
              {state.profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.fullName} - {profile.role}
                </option>
              ))}
            </select>
          </FormLabel>
          <FormLabel label="Approver, optional">
            <select disabled={archived} value={draft.approverId || ""} onChange={(event) => setValue("approverId", event.target.value)} className={inputClass}>
              <option value="">Select approver</option>
              {state.profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.fullName}
                </option>
              ))}
            </select>
          </FormLabel>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Schedule</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <FormLabel label="Frequency type" error={errors.frequencyType}>
            <select disabled={archived} value={draft.frequencyType} onChange={(event) => setValue("frequencyType", event.target.value as FrequencyType)} className={inputClass}>
              {frequencies.map((frequency) => (
                <option key={frequency} value={frequency}>
                  {frequency}
                </option>
              ))}
            </select>
          </FormLabel>
          <FormLabel label="Frequency details">
            <input disabled={archived} value={draft.frequencyDetails} onChange={(event) => setValue("frequencyDetails", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Start date" error={errors.startDate}>
            <input disabled={archived} type="date" value={draft.startDate} onChange={(event) => setValue("startDate", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="End date, optional" error={errors.endDate}>
            <input disabled={archived} type="date" value={draft.endDate || ""} onChange={(event) => setValue("endDate", event.target.value)} className={inputClass} />
          </FormLabel>
          <FormLabel label="Due time / multiple due times" error={errors.dueTimesText}>
            <input disabled={archived} value={draft.dueTimesText} onChange={(event) => setValue("dueTimesText", event.target.value)} placeholder="06:00, 12:00, 18:00" className={inputClass} />
          </FormLabel>
          <FormLabel label="Day of month, optional">
            <input
              disabled={archived}
              type="number"
              min={1}
              max={31}
              value={draft.dayOfMonth || ""}
              onChange={(event) => setValue("dayOfMonth", event.target.value ? Number(event.target.value) : undefined)}
              className={inputClass}
            />
          </FormLabel>
        </div>
        <div className="mt-4">
          <p className="text-sm font-semibold text-slate-700">Days of week, optional</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {dayNames.map((day, index) => {
              const selected = draft.daysOfWeek.includes(index);
              return (
                <button
                  disabled={archived}
                  key={day}
                  type="button"
                  onClick={() =>
                    setValue("daysOfWeek", selected ? draft.daysOfWeek.filter((item) => item !== index) : [...draft.daysOfWeek, index].sort())
                  }
                  className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                    selected ? "border-navy-700 bg-navy-700 text-white" : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Standards</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <FormLabel label="Required standard / compliance requirement" error={errors.requiredStandard}>
            <textarea disabled={archived} value={draft.requiredStandard} onChange={(event) => setValue("requiredStandard", event.target.value)} className={inputClass} rows={3} />
          </FormLabel>
          <FormLabel label="Acceptance criteria">
            <textarea disabled={archived} value={draft.acceptanceCriteria} onChange={(event) => setValue("acceptanceCriteria", event.target.value)} className={inputClass} rows={3} />
          </FormLabel>
          <FormLabel label="Instructions / remarks">
            <textarea disabled={archived} value={draft.instructions} onChange={(event) => setValue("instructions", event.target.value)} className={inputClass} rows={3} />
          </FormLabel>
          <FormLabel label="Risk level">
            <select disabled={archived} value={draft.riskLevel} onChange={(event) => setValue("riskLevel", event.target.value as RiskLevel)} className={inputClass}>
              {riskLevels.map((risk) => (
                <option key={risk} value={risk}>
                  {risk}
                </option>
              ))}
            </select>
          </FormLabel>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-ink">Form Template</h3>
            <p className="text-sm text-slate-500">Define the fields that the DO system will later use for execution records.</p>
          </div>
          <Button type="button" variant="secondary" onClick={() => setFields((current) => [...current, createField(current.length + 1)])} disabled={archived}>
            <Plus size={16} />
            Add field
          </Button>
        </div>
        {errors.fields ? <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{errors.fields}</p> : null}
        <div className="mt-5 space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="rounded-xl border border-slate-200 p-4">
              <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_90px_1fr_1fr_auto]">
                <input disabled={archived} value={field.fieldLabel} onChange={(event) => updateField(index, { fieldLabel: event.target.value })} placeholder="Field label" className={inputClass} />
                <select disabled={archived} value={field.fieldType} onChange={(event) => updateField(index, { fieldType: event.target.value as FieldType })} className={inputClass}>
                  {fieldTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input disabled={archived} type="checkbox" checked={field.isRequired} onChange={(event) => updateField(index, { isRequired: event.target.checked })} />
                  Required
                </label>
                <input disabled={archived} value={field.placeholder} onChange={(event) => updateField(index, { placeholder: event.target.value })} placeholder="Placeholder" className={inputClass} />
                <input
                  disabled={archived}
                  value={field.options.join(", ")}
                  onChange={(event) =>
                    updateField(index, {
                      options: event.target.value
                        .split(",")
                        .map((option) => option.trim())
                        .filter(Boolean)
                    })
                  }
                  placeholder="Options"
                  className={inputClass}
                />
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveField(index, -1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Move up">
                    <ArrowUp size={16} />
                  </button>
                  <button type="button" onClick={() => moveField(index, 1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Move down">
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFields((current) => current.filter((_, fieldIndex) => fieldIndex !== index))}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    aria-label="Delete field"
                    disabled={archived}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <input disabled={archived} value={field.helpText} onChange={(event) => updateField(index, { helpText: event.target.value })} placeholder="Help text" className={`mt-3 ${inputClass}`} />
            </div>
          ))}
        </div>
      </Card>

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-slate-200 bg-white/95 p-4 backdrop-blur sm:-mx-6 lg:-mx-8 no-print">
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => navigate("plans")}>
            Cancel
          </Button>
          <Button type="button" variant="secondary" loading={saving} disabled={archived} onClick={() => savePlan("Draft", mode === "create" ? "Created plan" : "Updated plan")}>
            Save as Draft
          </Button>
          <Button type="button" variant="secondary" loading={saving} disabled={archived} onClick={() => savePlan("Pending Approval", "Submitted plan for approval")}>
            Submit for Approval
          </Button>
          <Button type="button" loading={saving} disabled={archived} onClick={() => savePlan("Active", category ? "Activated plan" : "Updated plan")}>
            Save and Activate
          </Button>
        </div>
      </div>
    </form>
  );
}
