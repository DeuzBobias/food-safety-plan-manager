import { AlertCircle, CheckCircle2, Info, Loader2, Search, X, XCircle } from "lucide-react";
import type { PlanStatus, RiskLevel, ScheduleStatus, ToastMessage } from "../types";

const statusStyles: Record<string, string> = {
  Draft: "bg-slate-100 text-slate-700 ring-slate-200",
  "Pending Approval": "bg-amber-100 text-amber-800 ring-amber-200",
  Active: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  Inactive: "bg-slate-200 text-slate-700 ring-slate-300",
  Archived: "bg-zinc-200 text-zinc-700 ring-zinc-300",
  Upcoming: "bg-sky-100 text-sky-800 ring-sky-200",
  "Due Today": "bg-amber-100 text-amber-800 ring-amber-200",
  Overdue: "bg-red-100 text-red-800 ring-red-200",
  Cancelled: "bg-zinc-200 text-zinc-700 ring-zinc-300",
  "Completed Placeholder": "bg-emerald-100 text-emerald-800 ring-emerald-200",
  Compliant: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  "Needs Attention": "bg-amber-100 text-amber-800 ring-amber-200",
  Restricted: "bg-red-100 text-red-800 ring-red-200",
  "Pending Check": "bg-sky-100 text-sky-800 ring-sky-200",
  Low: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  Medium: "bg-sky-100 text-sky-800 ring-sky-200",
  High: "bg-amber-100 text-amber-800 ring-amber-200",
  Critical: "bg-red-100 text-red-800 ring-red-200"
};

export function StatusBadge({ value }: { value: PlanStatus | ScheduleStatus | RiskLevel | string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
        statusStyles[value] || "bg-slate-100 text-slate-700 ring-slate-200"
      }`}
    >
      {value}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  loading,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
}) {
  const styles = {
    primary: "bg-navy-700 text-white hover:bg-navy-800 shadow-sm",
    secondary: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "text-slate-700 hover:bg-slate-100"
  };
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : null}
      {children}
    </button>
  );
}

export function Card({
  children,
  className = ""
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={`rounded-xl border border-slate-200 bg-white shadow-soft ${className}`}>{children}</section>;
}

export function DashboardCard({
  label,
  value,
  helper,
  icon
}: {
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
          {helper ? <p className="mt-1 text-xs text-slate-500">{helper}</p> : null}
        </div>
        <div className="rounded-lg bg-sky-50 p-2 text-navy-700">{icon}</div>
      </div>
    </Card>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search"
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="relative block">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-navy-500 focus:ring-2 focus:ring-sky-100"
      />
    </label>
  );
}

export function FormLabel({
  label,
  children,
  error
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">{error}</span> : null}
    </label>
  );
}

export const inputClass =
  "min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-navy-500 focus:ring-2 focus:ring-sky-100";

export function Modal({
  title,
  description,
  children,
  onClose
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-ink">{title}</h2>
            {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <Info className="mx-auto text-slate-400" size={32} />
      <h3 className="mt-3 text-base font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-1 max-w-xl text-sm text-slate-500">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Toasts({ toasts, onDismiss }: { toasts: ToastMessage[]; onDismiss: (id: string) => void }) {
  const icon = {
    success: <CheckCircle2 size={18} className="text-emerald-600" />,
    error: <XCircle size={18} className="text-red-600" />,
    warning: <AlertCircle size={18} className="text-amber-600" />,
    info: <Info size={18} className="text-sky-600" />
  };

  return (
    <div className="fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 no-print">
      {toasts.map((toast) => (
        <div key={toast.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-soft">
          <div className="flex items-start gap-3">
            {icon[toast.type]}
            <div className="flex-1">
              <p className="text-sm font-bold text-ink">{toast.title}</p>
              {toast.description ? <p className="mt-1 text-sm text-slate-500">{toast.description}</p> : null}
            </div>
            <button className="text-slate-400 hover:text-slate-700" onClick={() => onDismiss(toast.id)} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
