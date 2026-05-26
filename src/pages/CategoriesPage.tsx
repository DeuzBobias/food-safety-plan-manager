import { Copy, Eye, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button, Card, FormLabel, Modal, StatusBadge, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { FieldType, FrequencyType, MonitoringCategory, TemplateField } from "../types";
import { generatedId } from "../utils/dates";

const frequencies: FrequencyType[] = ["Daily", "Weekly", "Monthly", "Specific Days", "Multiple Times Per Day", "Custom"];
const fieldTypes: FieldType[] = ["Text", "Number", "Date", "Time", "Temperature", "Select", "Multi-select", "Checkbox", "Long text / remarks", "File upload placeholder"];

function emptyCategory(): MonitoringCategory {
  return {
    id: generatedId("category"),
    name: "",
    description: "",
    defaultFrequencyType: "Daily",
    defaultFrequencyDetails: "",
    defaultAssignedRole: "",
    defaultVerifierRole: "",
    defaultRequiredStandard: "",
    defaultTemplate: [],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function emptyField(order: number): TemplateField {
  return {
    id: generatedId("field"),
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

export function CategoriesPage() {
  const { state, upsertCategory, duplicateCategory, navigate } = useAppData();
  const [editing, setEditing] = useState<MonitoringCategory | null>(null);

  function saveCategory() {
    if (!editing?.name.trim()) return;
    upsertCategory(editing);
    setEditing(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Maintain default PLAN templates derived from the monitoring record structure.</p>
        <Button type="button" onClick={() => setEditing(emptyCategory())}>
          <Plus size={16} />
          Add Category
        </Button>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {state.categories.map((category) => {
          const plans = state.plans.filter((plan) => plan.categoryId === category.id);
          return (
            <Card key={category.id} className="p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-ink">{category.name}</h3>
                    <StatusBadge value={category.isActive ? "Active" : "Inactive"} />
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{category.description}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" onClick={() => setEditing(category)}>
                    <Pencil size={15} />
                    Edit
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => duplicateCategory(category.id)}>
                    <Copy size={15} />
                    Duplicate
                  </Button>
                </div>
              </div>
              <dl className="mt-5 grid gap-4 text-sm md:grid-cols-2">
                <div>
                  <dt className="font-semibold text-slate-500">Default frequency</dt>
                  <dd className="mt-1 text-slate-800">{category.defaultFrequencyDetails}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">Default personnel / verifier</dt>
                  <dd className="mt-1 text-slate-800">
                    {category.defaultAssignedRole} / {category.defaultVerifierRole}
                  </dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="font-semibold text-slate-500">Standard</dt>
                  <dd className="mt-1 text-slate-800">{category.defaultRequiredStandard}</dd>
                </div>
              </dl>
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-700">Default form template</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {category.defaultTemplate.map((field) => (
                    <span key={field.id} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                      {field.fieldLabel}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button type="button" variant="secondary" onClick={() => navigate("plans")}>
                  <Eye size={15} />
                  View {plans.length} plan(s)
                </Button>
                <Button type="button" variant="secondary" onClick={() => upsertCategory({ ...category, isActive: !category.isActive })}>
                  <Power size={15} />
                  {category.isActive ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {editing ? (
        <Modal title={editing.name ? "Edit category" : "Add category"} onClose={() => setEditing(null)}>
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <FormLabel label="Category name">
                <input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} className={inputClass} />
              </FormLabel>
              <FormLabel label="Default frequency type">
                <select
                  value={editing.defaultFrequencyType}
                  onChange={(event) => setEditing({ ...editing, defaultFrequencyType: event.target.value as FrequencyType })}
                  className={inputClass}
                >
                  {frequencies.map((frequency) => (
                    <option key={frequency} value={frequency}>
                      {frequency}
                    </option>
                  ))}
                </select>
              </FormLabel>
              <FormLabel label="Description">
                <textarea value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} className={inputClass} rows={3} />
              </FormLabel>
              <FormLabel label="Default frequency details">
                <textarea
                  value={editing.defaultFrequencyDetails}
                  onChange={(event) => setEditing({ ...editing, defaultFrequencyDetails: event.target.value })}
                  className={inputClass}
                  rows={3}
                />
              </FormLabel>
              <FormLabel label="Default assigned role">
                <input value={editing.defaultAssignedRole} onChange={(event) => setEditing({ ...editing, defaultAssignedRole: event.target.value })} className={inputClass} />
              </FormLabel>
              <FormLabel label="Default verifier role">
                <input value={editing.defaultVerifierRole} onChange={(event) => setEditing({ ...editing, defaultVerifierRole: event.target.value })} className={inputClass} />
              </FormLabel>
              <FormLabel label="Default required standard">
                <textarea
                  value={editing.defaultRequiredStandard}
                  onChange={(event) => setEditing({ ...editing, defaultRequiredStandard: event.target.value })}
                  className={inputClass}
                  rows={3}
                />
              </FormLabel>
              <label className="flex items-center gap-2 pt-7 text-sm font-semibold text-slate-700">
                <input type="checkbox" checked={editing.isActive} onChange={(event) => setEditing({ ...editing, isActive: event.target.checked })} />
                Active category
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-slate-700">Default template fields</p>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditing({ ...editing, defaultTemplate: [...editing.defaultTemplate, emptyField(editing.defaultTemplate.length + 1)] })}
                >
                  <Plus size={15} />
                  Add field
                </Button>
              </div>
              <div className="mt-3 space-y-3">
                {editing.defaultTemplate.map((field, index) => (
                  <div key={field.id} className="grid gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-[1fr_1fr_auto]">
                    <input
                      value={field.fieldLabel}
                      onChange={(event) =>
                        setEditing({
                          ...editing,
                          defaultTemplate: editing.defaultTemplate.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, fieldLabel: event.target.value } : item
                          )
                        })
                      }
                      placeholder="Field label"
                      className={inputClass}
                    />
                    <select
                      value={field.fieldType}
                      onChange={(event) =>
                        setEditing({
                          ...editing,
                          defaultTemplate: editing.defaultTemplate.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, fieldType: event.target.value as FieldType } : item
                          )
                        })
                      }
                      className={inputClass}
                    >
                      {fieldTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, defaultTemplate: editing.defaultTemplate.filter((_, itemIndex) => itemIndex !== index) })}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      aria-label="Remove field"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="button" onClick={saveCategory}>
                Save Category
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
