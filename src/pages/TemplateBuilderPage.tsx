import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, EmptyState, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { FieldType, TemplateField } from "../types";
import { generatedId } from "../utils/dates";

const fieldTypes: FieldType[] = ["Text", "Number", "Date", "Time", "Temperature", "Select", "Multi-select", "Checkbox", "Long text / remarks", "File upload placeholder"];

function newField(order: number, planId: string): TemplateField {
  return {
    id: generatedId("field"),
    planId,
    fieldLabel: "",
    fieldType: "Text",
    isRequired: true,
    placeholder: "",
    helpText: "",
    options: [],
    validationRules: {},
    sortOrder: order,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

export function TemplateBuilderPage() {
  const { state, updatePlan, showToast } = useAppData();
  const [planId, setPlanId] = useState(state.plans[0]?.id || "");
  const plan = state.plans.find((item) => item.id === planId);
  const initialFields = useMemo(
    () => state.fields.filter((field) => field.planId === planId).sort((a, b) => a.sortOrder - b.sortOrder),
    [planId, state.fields]
  );
  const [fields, setFields] = useState<TemplateField[]>(initialFields);

  function selectPlan(nextPlanId: string) {
    setPlanId(nextPlanId);
    setFields(state.fields.filter((field) => field.planId === nextPlanId).sort((a, b) => a.sortOrder - b.sortOrder));
  }

  function updateField(index: number, patch: Partial<TemplateField>) {
    setFields((current) => current.map((field, currentIndex) => (currentIndex === index ? { ...field, ...patch } : field)));
  }

  function move(index: number, direction: -1 | 1) {
    setFields((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((field, order) => ({ ...field, sortOrder: order + 1 }));
    });
  }

  function save() {
    if (!plan) return;
    if (!fields.length || fields.some((field) => !field.fieldLabel.trim())) {
      showToast({ type: "error", title: "Template needs at least one complete field" });
      return;
    }
    updatePlan(plan, fields, "Updated form template");
  }

  if (!plan) return <EmptyState title="No plans available" description="Create a monitoring plan before building its execution template." />;

  return (
    <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <label className="block flex-1">
            <span className="text-sm font-semibold text-slate-700">Select monitoring plan</span>
            <select value={planId} onChange={(event) => selectPlan(event.target.value)} className={`mt-1.5 ${inputClass}`}>
              {state.plans.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => setFields((current) => [...current, newField(current.length + 1, plan.id)])}>
              <Plus size={16} />
              Add field
            </Button>
            <Button type="button" onClick={save}>
              <Save size={16} />
              Save template
            </Button>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="rounded-xl border border-slate-200 p-4">
              <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr_110px_1fr_auto]">
                <input value={field.fieldLabel} onChange={(event) => updateField(index, { fieldLabel: event.target.value })} placeholder="Field label" className={inputClass} />
                <select value={field.fieldType} onChange={(event) => updateField(index, { fieldType: event.target.value as FieldType })} className={inputClass}>
                  {fieldTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={field.isRequired} onChange={(event) => updateField(index, { isRequired: event.target.checked })} />
                  Required
                </label>
                <input value={field.placeholder} onChange={(event) => updateField(index, { placeholder: event.target.value })} placeholder="Placeholder" className={inputClass} />
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(index, -1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Move up">
                    <ArrowUp size={16} />
                  </button>
                  <button type="button" onClick={() => move(index, 1)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Move down">
                    <ArrowDown size={16} />
                  </button>
                  <button type="button" onClick={() => setFields((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Delete field">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <input value={field.helpText} onChange={(event) => updateField(index, { helpText: event.target.value })} placeholder="Help text" className={inputClass} />
                <input
                  value={field.options.join(", ")}
                  onChange={(event) =>
                    updateField(index, {
                      options: event.target.value
                        .split(",")
                        .map((option) => option.trim())
                        .filter(Boolean)
                    })
                  }
                  placeholder="Select options, comma separated"
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-lg font-bold text-ink">Preview</h3>
        <p className="mt-1 text-sm text-slate-500">{plan.title}</p>
        <div className="mt-5 space-y-4">
          {fields.map((field) => (
            <label key={field.id} className="block">
              <span className="text-sm font-semibold text-slate-700">
                {field.fieldLabel || "Untitled field"} {field.isRequired ? <span className="text-red-500">*</span> : null}
              </span>
              {field.fieldType === "Checkbox" ? (
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" disabled />
                  Checked / compliant
                </div>
              ) : field.fieldType === "Select" || field.fieldType === "Multi-select" ? (
                <select disabled className={`mt-1.5 ${inputClass}`}>
                  <option>{field.placeholder || "Select option"}</option>
                  {field.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              ) : field.fieldType === "Long text / remarks" ? (
                <textarea disabled className={`mt-1.5 ${inputClass}`} placeholder={field.placeholder} rows={3} />
              ) : (
                <input disabled className={`mt-1.5 ${inputClass}`} placeholder={field.placeholder} />
              )}
              {field.helpText ? <span className="mt-1 block text-xs text-slate-500">{field.helpText}</span> : null}
            </label>
          ))}
        </div>
      </Card>
    </div>
  );
}
