import { Card, StatusBadge } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";

export function AuditLogsPage() {
  const { state } = useAppData();

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Performed by</th>
              <th className="px-4 py-3">Plan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.auditLogs.map((log) => {
              const actor = state.profiles.find((profile) => profile.id === log.performedBy);
              const plan = state.plans.find((item) => item.id === log.planId);
              return (
                <tr key={log.id}>
                  <td className="px-4 py-4 text-slate-700">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-4">
                    <StatusBadge value={log.action} />
                  </td>
                  <td className="px-4 py-4 text-slate-700">{log.description}</td>
                  <td className="px-4 py-4 text-slate-700">{actor?.fullName || "System"}</td>
                  <td className="px-4 py-4 text-slate-700">{plan?.title || "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
