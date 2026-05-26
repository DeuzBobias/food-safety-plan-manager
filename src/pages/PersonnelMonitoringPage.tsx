import { AlertTriangle, CalendarClock, Pencil, Plus, Trash2, UserCheck, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, DashboardCard, EmptyState, FormLabel, Modal, SearchInput, StatusBadge, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { PersonnelMonitoringStatus, PersonnelRecord, ProfileStatus } from "../types";
import { formatDate, generatedId, todayIso } from "../utils/dates";
import { canManagePersonnel } from "../utils/permissions";

const monitoringStatuses: PersonnelMonitoringStatus[] = ["Compliant", "Needs Attention", "Restricted", "Pending Check"];
const employmentStatuses: ProfileStatus[] = ["Active", "Inactive"];

function blankPersonnel(productLine: string, checkerId?: string, verifierId?: string): PersonnelRecord {
  return {
    id: generatedId("personnel"),
    personnelCode: "",
    fullName: "",
    position: "Production Food Handler",
    department: "Production",
    productLine,
    employmentStatus: "Active",
    monitoringStatus: "Pending Check",
    lastCheckDate: "",
    nextCheckDate: todayIso(),
    assignedCheckerId: checkerId,
    verifierId,
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

export function PersonnelMonitoringPage() {
  const { state, currentUser, upsertPersonnel, deletePersonnel, showToast } = useAppData();
  const defaultChecker = state.profiles.find((profile) => profile.fullName === "Guard on Duty")?.id;
  const defaultVerifier = state.profiles.find((profile) => profile.fullName === "Raffy Gonzales")?.id;
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [productLine, setProductLine] = useState("All");
  const [monitoringStatus, setMonitoringStatus] = useState("All");
  const [employmentStatus, setEmploymentStatus] = useState("All");
  const [editing, setEditing] = useState<PersonnelRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<PersonnelRecord | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const canManage = currentUser ? canManagePersonnel(currentUser.role) : false;
  const profileName = (id?: string) => state.profiles.find((profile) => profile.id === id)?.fullName || "Unassigned";
  const departments = Array.from(new Set(state.personnel.map((person) => person.department).filter(Boolean)));

  const filteredPersonnel = useMemo(() => {
    const term = search.toLowerCase();
    return state.personnel
      .filter((person) => (department === "All" ? true : person.department === department))
      .filter((person) => (productLine === "All" ? true : person.productLine === productLine))
      .filter((person) => (monitoringStatus === "All" ? true : person.monitoringStatus === monitoringStatus))
      .filter((person) => (employmentStatus === "All" ? true : person.employmentStatus === employmentStatus))
      .filter((person) =>
        [
          person.personnelCode,
          person.fullName,
          person.position,
          person.department,
          person.productLine,
          person.monitoringStatus,
          profileName(person.assignedCheckerId),
          profileName(person.verifierId)
        ]
          .join(" ")
          .toLowerCase()
          .includes(term)
      )
      .sort((a, b) => a.personnelCode.localeCompare(b.personnelCode, undefined, { numeric: true }));
  }, [department, employmentStatus, monitoringStatus, productLine, search, state.personnel]);

  const activeCount = state.personnel.filter((person) => person.employmentStatus === "Active").length;
  const attentionCount = state.personnel.filter((person) => person.monitoringStatus === "Needs Attention").length;
  const restrictedCount = state.personnel.filter((person) => person.monitoringStatus === "Restricted").length;
  const pendingCount = state.personnel.filter((person) => person.monitoringStatus === "Pending Check").length;

  function setEditingValue<K extends keyof PersonnelRecord>(key: K, value: PersonnelRecord[K]) {
    setEditing((current) => (current ? { ...current, [key]: value } : current));
  }

  function savePersonnel() {
    if (!editing) return;
    const nextErrors: Record<string, string> = {};
    if (!editing.personnelCode.trim()) nextErrors.personnelCode = "Personnel ID is required.";
    if (!editing.fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!editing.position.trim()) nextErrors.position = "Position is required.";
    if (!editing.department.trim()) nextErrors.department = "Department is required.";
    if (!editing.productLine.trim()) nextErrors.productLine = "Product line is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      showToast({ type: "error", title: "Review personnel details", description: "Some required fields need attention." });
      return;
    }
    upsertPersonnel(editing);
    setEditing(null);
    setErrors({});
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Track the personnel roster used by hygiene monitoring plans, including checker, verifier, current readiness status, and next planned check.
        </p>
        {canManage ? (
          <Button type="button" onClick={() => setEditing(blankPersonnel(state.companySettings.productLines[0] || "", defaultChecker, defaultVerifier))}>
            <Plus size={16} />
            Add Personnel
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard label="Total personnel" value={state.personnel.length} icon={<Users size={20} />} />
        <DashboardCard label="Active personnel" value={activeCount} icon={<UserCheck size={20} />} />
        <DashboardCard label="Needs attention" value={attentionCount} icon={<AlertTriangle size={20} />} />
        <DashboardCard label="Restricted" value={restrictedCount} icon={<AlertTriangle size={20} />} />
        <DashboardCard label="Pending check" value={pendingCount} icon={<CalendarClock size={20} />} />
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <SearchInput value={search} onChange={setSearch} placeholder="Search ID, name, role, checker" />
          <select value={department} onChange={(event) => setDepartment(event.target.value)} className={inputClass}>
            <option value="All">All departments</option>
            {departments.map((item) => (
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
          <select value={monitoringStatus} onChange={(event) => setMonitoringStatus(event.target.value)} className={inputClass}>
            <option value="All">All monitoring statuses</option>
            {monitoringStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select value={employmentStatus} onChange={(event) => setEmploymentStatus(event.target.value)} className={inputClass}>
            <option value="All">All employment statuses</option>
            {employmentStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {filteredPersonnel.length ? (
        <>
          <Card className="hidden overflow-hidden xl:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Personnel</th>
                    <th className="px-4 py-3">Department / line</th>
                    <th className="px-4 py-3">Monitoring status</th>
                    <th className="px-4 py-3">Checker / verifier</th>
                    <th className="px-4 py-3">Check dates</th>
                    <th className="px-4 py-3">Notes</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPersonnel.map((person) => (
                    <tr key={person.id} className="align-top">
                      <td className="px-4 py-4">
                        <p className="font-bold text-ink">{person.personnelCode}</p>
                        <p className="mt-1 font-semibold text-slate-800">{person.fullName}</p>
                        <p className="text-xs text-slate-500">{person.position}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-700">{person.department}</p>
                        <p className="text-xs text-slate-500">{person.productLine}</p>
                        <div className="mt-2">
                          <StatusBadge value={person.employmentStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge value={person.monitoringStatus} />
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        <p>Checker: {profileName(person.assignedCheckerId)}</p>
                        <p className="mt-1 text-xs text-slate-500">Verifier: {profileName(person.verifierId)}</p>
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        <p>Last: {person.lastCheckDate ? formatDate(person.lastCheckDate) : "Not checked"}</p>
                        <p className="mt-1 text-xs text-slate-500">Next: {person.nextCheckDate ? formatDate(person.nextCheckDate) : "Not scheduled"}</p>
                      </td>
                      <td className="max-w-xs px-4 py-4 text-slate-600">{person.notes || "-"}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button type="button" variant="secondary" disabled={!canManage} onClick={() => setEditing(person)}>
                            <Pencil size={15} />
                            Edit
                          </Button>
                          <Button type="button" variant="danger" disabled={!canManage} onClick={() => setConfirmDelete(person)}>
                            <Trash2 size={15} />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-4 xl:hidden">
            {filteredPersonnel.map((person) => (
              <Card key={person.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-navy-700">{person.personnelCode}</p>
                    <h3 className="mt-1 font-bold text-ink">{person.fullName}</h3>
                    <p className="text-sm text-slate-500">{person.position}</p>
                  </div>
                  <StatusBadge value={person.monitoringStatus} />
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-slate-500">Department</dt>
                    <dd className="text-slate-800">{person.department}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Product line</dt>
                    <dd className="text-slate-800">{person.productLine}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Checker</dt>
                    <dd className="text-slate-800">{profileName(person.assignedCheckerId)}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Next check</dt>
                    <dd className="text-slate-800">{person.nextCheckDate ? formatDate(person.nextCheckDate) : "Not scheduled"}</dd>
                  </div>
                </dl>
                {person.notes ? <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{person.notes}</p> : null}
                {canManage ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" onClick={() => setEditing(person)}>
                      <Pencil size={15} />
                      Edit
                    </Button>
                    <Button type="button" variant="danger" onClick={() => setConfirmDelete(person)}>
                      <Trash2 size={15} />
                      Delete
                    </Button>
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="No personnel found"
          description="Adjust the filters or add personnel to the hygiene monitoring roster."
          action={
            canManage ? (
              <Button type="button" onClick={() => setEditing(blankPersonnel(state.companySettings.productLines[0] || "", defaultChecker, defaultVerifier))}>
                <Plus size={16} />
                Add Personnel
              </Button>
            ) : undefined
          }
        />
      )}

      {editing ? (
        <Modal title={editing.fullName ? "Edit personnel" : "Add personnel"} onClose={() => setEditing(null)}>
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <FormLabel label="Personnel ID" error={errors.personnelCode}>
                <input value={editing.personnelCode} onChange={(event) => setEditingValue("personnelCode", event.target.value)} className={inputClass} placeholder="FH9" />
              </FormLabel>
              <FormLabel label="Full name" error={errors.fullName}>
                <input value={editing.fullName} onChange={(event) => setEditingValue("fullName", event.target.value)} className={inputClass} />
              </FormLabel>
              <FormLabel label="Position" error={errors.position}>
                <input value={editing.position} onChange={(event) => setEditingValue("position", event.target.value)} className={inputClass} />
              </FormLabel>
              <FormLabel label="Department" error={errors.department}>
                <input value={editing.department} onChange={(event) => setEditingValue("department", event.target.value)} className={inputClass} />
              </FormLabel>
              <FormLabel label="Product line" error={errors.productLine}>
                <select value={editing.productLine} onChange={(event) => setEditingValue("productLine", event.target.value)} className={inputClass}>
                  <option value="">Select product line</option>
                  {state.companySettings.productLines.map((line) => (
                    <option key={line} value={line}>
                      {line}
                    </option>
                  ))}
                </select>
              </FormLabel>
              <FormLabel label="Employment status">
                <select value={editing.employmentStatus} onChange={(event) => setEditingValue("employmentStatus", event.target.value as ProfileStatus)} className={inputClass}>
                  {employmentStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </FormLabel>
              <FormLabel label="Monitoring status">
                <select
                  value={editing.monitoringStatus}
                  onChange={(event) => setEditingValue("monitoringStatus", event.target.value as PersonnelMonitoringStatus)}
                  className={inputClass}
                >
                  {monitoringStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </FormLabel>
              <FormLabel label="Assigned checker">
                <select value={editing.assignedCheckerId || ""} onChange={(event) => setEditingValue("assignedCheckerId", event.target.value)} className={inputClass}>
                  <option value="">Unassigned</option>
                  {state.profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.fullName}
                    </option>
                  ))}
                </select>
              </FormLabel>
              <FormLabel label="Verifier">
                <select value={editing.verifierId || ""} onChange={(event) => setEditingValue("verifierId", event.target.value)} className={inputClass}>
                  <option value="">Unassigned</option>
                  {state.profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.fullName}
                    </option>
                  ))}
                </select>
              </FormLabel>
              <FormLabel label="Last check date">
                <input value={editing.lastCheckDate || ""} type="date" onChange={(event) => setEditingValue("lastCheckDate", event.target.value)} className={inputClass} />
              </FormLabel>
              <FormLabel label="Next planned check">
                <input value={editing.nextCheckDate || ""} type="date" onChange={(event) => setEditingValue("nextCheckDate", event.target.value)} className={inputClass} />
              </FormLabel>
              <FormLabel label="Notes">
                <textarea value={editing.notes} onChange={(event) => setEditingValue("notes", event.target.value)} className={inputClass} rows={3} />
              </FormLabel>
            </div>
            <div className="rounded-xl bg-sky-50 p-4 text-sm text-navy-800">
              This page tracks personnel roster and monitoring readiness. Actual daily submission records still belong to the future DO module.
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="button" onClick={savePersonnel}>
                Save Personnel
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}

      {confirmDelete ? (
        <Modal title="Delete personnel" description={`Delete ${confirmDelete.fullName} from the monitoring roster?`} onClose={() => setConfirmDelete(null)}>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                deletePersonnel(confirmDelete.id);
                setConfirmDelete(null);
              }}
            >
              Delete
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
