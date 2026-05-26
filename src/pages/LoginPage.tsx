import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button, Card, inputClass } from "../components/Primitives";
import { useAppData } from "../context/AppDataContext";
import { isSupabaseConfigured } from "../lib/supabase";

export function LoginPage() {
  const { state, login } = useAppData();
  const [email, setEmail] = useState("admin@foodsafety.local");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen overflow-x-hidden bg-slate-50 lg:grid-cols-[1fr_520px]">
      <section className="flex min-h-[42vh] min-w-0 items-center bg-navy-900 px-6 py-12 text-white lg:min-h-screen lg:px-14">
        <div className="mx-0 min-w-0 max-w-2xl lg:mx-auto">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky-400 text-navy-900 shadow-soft">
            <ShieldCheck size={30} />
          </div>
          <h1 className="mt-8 max-w-[12ch] break-words text-2xl font-bold leading-tight sm:max-w-xl sm:text-5xl">Food Safety Plan Manager</h1>
          <p className="mt-5 max-w-[32ch] break-words text-base leading-7 text-sky-100 sm:max-w-xl sm:text-lg">
            A focused PLAN-stage system for defining what must be monitored, who owns it, how often it happens, and which records another PDCA module will later execute.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-sky-50 sm:grid-cols-3">
            <div className="rounded-xl bg-white/10 p-4">
              <p className="font-bold">6 default categories</p>
              <p className="mt-1 text-sky-100">Based on the monitoring summary PDF.</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4">
              <p className="font-bold">Monthly scheduling</p>
              <p className="mt-1 text-sky-100">Generate expected planned tasks only.</p>
            </div>
            <div className="rounded-xl bg-white/10 p-4">
              <p className="font-bold">Role-aware access</p>
              <p className="mt-1 text-sky-100">Admin, owner, manager, supervisor, staff.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="flex items-center px-5 py-10 sm:px-10">
        <Card className="mx-0 w-full max-w-md p-6 lg:mx-auto">
          <h2 className="text-2xl font-bold text-ink">Sign in</h2>
          <p className="mt-2 text-sm text-slate-500">
            {isSupabaseConfigured
              ? "Supabase Auth is configured. Use an invited user account."
              : "Local demo mode is active. Use any seeded email with password demo123."}
          </p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Email</span>
              <input value={email} onChange={(event) => setEmail(event.target.value)} className={`mt-1.5 ${inputClass}`} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`mt-1.5 ${inputClass}`}
              />
            </label>
            {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p> : null}
            <Button type="submit" loading={loading} className="w-full">
              Sign in
            </Button>
          </form>

          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Demo accounts</p>
            <div className="mt-3 space-y-2">
              {state.profiles.slice(0, 5).map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => setEmail(profile.email)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-left text-sm ring-1 ring-slate-200 transition hover:ring-navy-500"
                >
                  <span className="font-semibold text-slate-700">{profile.fullName}</span>
                  <span className="text-xs text-slate-500">{profile.role}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
