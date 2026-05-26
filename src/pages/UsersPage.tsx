import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Card, SearchInput, StatusBadge, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import type { Profile, ProfileStatus, UserRole } from "../types";

const roles: UserRole[] = ["Admin", "Owner / Top Management", "Production Manager", "Supervisor", "Staff Viewer"];
const statuses: ProfileStatus[] = ["Active", "Inactive"];

export function UsersPage() {
  const { state, updateProfile } = useAppData();
  const [search, setSearch] = useState("");
  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase();
    return state.profiles.filter((profile) =>
      [profile.fullName, profile.email, profile.role, profile.position, profile.department].join(" ").toLowerCase().includes(term)
    );
  }, [search, state.profiles]);

  function update(profile: Profile, patch: Partial<Profile>) {
    updateProfile({ ...profile, ...patch });
  }

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="max-w-lg">
          <SearchInput value={search} onChange={setSearch} placeholder="Search users by name, email, role, or department" />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((profile) => (
                <tr key={profile.id}>
                  <td className="px-4 py-4">
                    <p className="font-bold text-ink">{profile.fullName}</p>
                    <p className="text-xs text-slate-500">{profile.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <select value={profile.role} onChange={(event) => update(profile, { role: event.target.value as UserRole })} className={inputClass}>
                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-4">
                    <input value={profile.position} onChange={(event) => update(profile, { position: event.target.value })} className={inputClass} />
                  </td>
                  <td className="px-4 py-4">
                    <input value={profile.department} onChange={(event) => update(profile, { department: event.target.value })} className={inputClass} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <select value={profile.status} onChange={(event) => update(profile, { status: event.target.value as ProfileStatus })} className={inputClass}>
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      <StatusBadge value={profile.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {!filteredUsers.length ? (
        <Card className="p-6 text-center text-slate-500">
          <Search className="mx-auto mb-2" />
          No users matched the search.
        </Card>
      ) : null}
    </div>
  );
}
