import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { createInitialState } from "../data/seed";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type {
  AppState,
  CompanySettings,
  MonitoringCategory,
  MonitoringPlan,
  MonitoringSchedule,
  PageKey,
  PersonnelRecord,
  PlanAuditLog,
  Profile,
  TemplateField,
  ToastMessage
} from "../types";
import { generatedId } from "../utils/dates";
import { generateSchedulesForPlan } from "../utils/schedule";

const storageKey = "food-safety-plan-manager-state";
const userStorageKey = "food-safety-plan-manager-user";

interface AppDataContextValue {
  state: AppState;
  currentUser: Profile | null;
  toasts: ToastMessage[];
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  removeToast: (id: string) => void;
  resetDemoData: () => void;
  addPlan: (plan: MonitoringPlan, fields: TemplateField[], action: string) => void;
  updatePlan: (plan: MonitoringPlan, fields?: TemplateField[], action?: string) => void;
  duplicatePlan: (planId: string) => string | undefined;
  deletePlan: (planId: string) => void;
  setPlanStatus: (planId: string, status: MonitoringPlan["status"], description?: string) => void;
  approvePlan: (planId: string) => void;
  generateSchedules: (month: number, year: number, planIds?: string[], regenerate?: boolean) => number;
  cancelSchedule: (scheduleId: string) => void;
  upsertCategory: (category: MonitoringCategory) => void;
  duplicateCategory: (categoryId: string) => void;
  updateCompanySettings: (settings: CompanySettings) => void;
  updateProfile: (profile: Profile) => void;
  upsertPersonnel: (personnel: PersonnelRecord) => void;
  deletePersonnel: (personnelId: string) => void;
  navigate: (page: PageKey, planId?: string) => void;
  activePage: PageKey;
  selectedPlanId?: string;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

function loadState(): AppState {
  const initial = createInitialState();
  const existing = window.localStorage.getItem(storageKey);
  if (!existing) return initial;
  try {
    const parsed = JSON.parse(existing) as Partial<AppState>;
    return {
      ...initial,
      ...parsed,
      personnel: parsed.personnel ?? initial.personnel,
      monthlySummaries: parsed.monthlySummaries ?? initial.monthlySummaries
    };
  } catch {
    return initial;
  }
}

function loadUser(profiles: Profile[]): Profile | null {
  const existing = window.localStorage.getItem(userStorageKey);
  if (!existing) return null;
  return profiles.find((profile) => profile.id === existing && profile.status === "Active") || null;
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [currentUser, setCurrentUser] = useState<Profile | null>(() => loadUser(loadState().profiles));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activePage, setActivePage] = useState<PageKey>("dashboard");
  const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>();

  const persist = useCallback((next: AppState) => {
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    return next;
  }, []);

  const actorId = currentUser?.id || "profile_admin";

  const addAudit = useCallback(
    (draft: AppState, input: Omit<PlanAuditLog, "id" | "performedBy" | "createdAt">) => {
      draft.auditLogs = [
        {
          id: generatedId("audit"),
          performedBy: actorId,
          createdAt: new Date().toISOString(),
          ...input
        },
        ...draft.auditLogs
      ];
    },
    [actorId]
  );

  const showToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = generatedId("toast");
    setToasts((current) => [{ id, ...toast }, ...current].slice(0, 4));
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 4200);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message);
      } else if (password !== "demo123") {
        throw new Error("Use the local demo password: demo123");
      }

      const profile = state.profiles.find(
        (item) => item.email.toLowerCase() === email.toLowerCase() && item.status === "Active"
      );
      if (!profile) throw new Error("No active profile is available for this email.");
      setCurrentUser(profile);
      window.localStorage.setItem(userStorageKey, profile.id);
      showToast({ type: "success", title: "Signed in", description: `Welcome, ${profile.fullName}.` });
    },
    [showToast, state.profiles]
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) await supabase.auth.signOut();
    setCurrentUser(null);
    window.localStorage.removeItem(userStorageKey);
  }, []);

  const resetDemoData = useCallback(() => {
    const next = createInitialState();
    setState(persist(next));
    showToast({ type: "success", title: "Demo data restored" });
  }, [persist, showToast]);

  const addPlan = useCallback(
    (plan: MonitoringPlan, fields: TemplateField[], action: string) => {
      setState((current) => {
        const next = { ...current };
        next.plans = [{ ...plan, createdBy: actorId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current.plans];
        next.fields = [
          ...fields.map((field, index) => ({
            ...field,
            id: generatedId("field"),
            planId: plan.id,
            sortOrder: index + 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })),
          ...current.fields
        ];
        addAudit(next, {
          planId: plan.id,
          action,
          description: `${action}: ${plan.title}`,
          newValue: plan
        });
        showToast({ type: "success", title: "Plan saved", description: plan.title });
        return persist(next);
      });
    },
    [actorId, addAudit, persist, showToast]
  );

  const updatePlan = useCallback(
    (plan: MonitoringPlan, fields?: TemplateField[], action = "Updated plan") => {
      setState((current) => {
        const previous = current.plans.find((item) => item.id === plan.id);
        const next = { ...current };
        next.plans = current.plans.map((item) =>
          item.id === plan.id ? { ...plan, updatedBy: actorId, updatedAt: new Date().toISOString() } : item
        );
        if (fields) {
          next.fields = [
            ...current.fields.filter((field) => field.planId !== plan.id),
            ...fields.map((field, index) => ({
              ...field,
              id: field.id || generatedId("field"),
              planId: plan.id,
              sortOrder: index + 1,
              updatedAt: new Date().toISOString()
            }))
          ];
        }
        addAudit(next, {
          planId: plan.id,
          action,
          description: `${action}: ${plan.title}`,
          oldValue: previous,
          newValue: plan
        });
        showToast({ type: "success", title: "Plan updated", description: plan.title });
        return persist(next);
      });
    },
    [actorId, addAudit, persist, showToast]
  );

  const duplicatePlan = useCallback(
    (planId: string) => {
      const original = state.plans.find((plan) => plan.id === planId);
      if (!original) return undefined;
      const newId = generatedId("plan");
      const copiedPlan: MonitoringPlan = {
        ...original,
        id: newId,
        title: `${original.title} Copy`,
        status: "Draft",
        approvedAt: undefined,
        approvedBy: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const copiedFields = state.fields
        .filter((field) => field.planId === planId)
        .map((field) => ({ ...field, id: generatedId("field"), planId: newId }));
      addPlan(copiedPlan, copiedFields, "Duplicated plan");
      return newId;
    },
    [addPlan, state.fields, state.plans]
  );

  const deletePlan = useCallback(
    (planId: string) => {
      setState((current) => {
        const plan = current.plans.find((item) => item.id === planId);
        const next = {
          ...current,
          plans: current.plans.filter((item) => item.id !== planId),
          fields: current.fields.filter((field) => field.planId !== planId),
          schedules: current.schedules.filter((schedule) => schedule.planId !== planId)
        };
        addAudit(next, {
          planId,
          action: "Deleted plan",
          description: `Deleted plan: ${plan?.title || planId}`,
          oldValue: plan
        });
        showToast({ type: "warning", title: "Plan deleted", description: plan?.title });
        return persist(next);
      });
    },
    [addAudit, persist, showToast]
  );

  const setPlanStatus = useCallback(
    (planId: string, status: MonitoringPlan["status"], description?: string) => {
      setState((current) => {
        const plan = current.plans.find((item) => item.id === planId);
        const next = { ...current };
        next.plans = current.plans.map((item) =>
          item.id === planId ? { ...item, status, updatedBy: actorId, updatedAt: new Date().toISOString() } : item
        );
        addAudit(next, {
          planId,
          action: `${status} plan`,
          description: description || `${plan?.title || planId} moved to ${status}.`,
          oldValue: plan?.status,
          newValue: status
        });
        showToast({ type: "success", title: `Plan ${status.toLowerCase()}`, description: plan?.title });
        return persist(next);
      });
    },
    [actorId, addAudit, persist, showToast]
  );

  const approvePlan = useCallback(
    (planId: string) => {
      setState((current) => {
        const plan = current.plans.find((item) => item.id === planId);
        const next = { ...current };
        next.plans = current.plans.map((item) =>
          item.id === planId
            ? {
                ...item,
                status: "Active",
                approvedBy: actorId,
                approvedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              }
            : item
        );
        addAudit(next, {
          planId,
          action: "Approved plan",
          description: `Approved and activated plan: ${plan?.title || planId}`,
          oldValue: plan,
          newValue: "Active"
        });
        showToast({ type: "success", title: "Plan approved", description: plan?.title });
        return persist(next);
      });
    },
    [actorId, addAudit, persist, showToast]
  );

  const generateSchedules = useCallback(
    (month: number, year: number, planIds?: string[], regenerate = true) => {
      let generatedCount = 0;
      setState((current) => {
        const selectedPlans = current.plans.filter((plan) => (!planIds?.length || planIds.includes(plan.id)) && plan.status === "Active");
        const generated = selectedPlans.flatMap((plan) => generateSchedulesForPlan(plan, month, year, actorId));
        generatedCount = generated.length;
        const next = { ...current };
        next.schedules = [
          ...(regenerate
            ? current.schedules.filter(
                (schedule) =>
                  schedule.generatedForMonth !== month ||
                  schedule.generatedForYear !== year ||
                  (planIds?.length ? !planIds.includes(schedule.planId) : false)
              )
            : current.schedules),
          ...generated
        ];
        addAudit(next, {
          action: regenerate ? "Regenerated schedules" : "Generated schedules",
          description: `${generated.length} schedule(s) generated for ${month}/${year}.`,
          newValue: { month, year, count: generated.length }
        });
        return persist(next);
      });
      showToast({ type: "success", title: "Schedules generated", description: `${generatedCount} planned task(s) created.` });
      return generatedCount;
    },
    [actorId, addAudit, persist, showToast]
  );

  const cancelSchedule = useCallback(
    (scheduleId: string) => {
      setState((current) => {
        const schedule = current.schedules.find((item) => item.id === scheduleId);
        const next = { ...current };
        next.schedules = current.schedules.map((item) =>
          item.id === scheduleId ? { ...item, status: "Cancelled", updatedAt: new Date().toISOString() } : item
        );
        addAudit(next, {
          planId: schedule?.planId,
          action: "Cancelled schedule",
          description: `Cancelled schedule ${scheduleId}.`,
          oldValue: schedule,
          newValue: "Cancelled"
        });
        showToast({ type: "warning", title: "Schedule cancelled" });
        return persist(next);
      });
    },
    [addAudit, persist, showToast]
  );

  const upsertCategory = useCallback(
    (category: MonitoringCategory) => {
      setState((current) => {
        const exists = current.categories.some((item) => item.id === category.id);
        const next = { ...current };
        next.categories = exists
          ? current.categories.map((item) => (item.id === category.id ? { ...category, updatedAt: new Date().toISOString() } : item))
          : [{ ...category, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current.categories];
        addAudit(next, {
          action: exists ? "Updated category" : "Created category",
          description: `${exists ? "Updated" : "Created"} category: ${category.name}`,
          newValue: category
        });
        showToast({ type: "success", title: exists ? "Category updated" : "Category created" });
        return persist(next);
      });
    },
    [addAudit, persist, showToast]
  );

  const duplicateCategory = useCallback(
    (categoryId: string) => {
      const category = state.categories.find((item) => item.id === categoryId);
      if (!category) return;
      upsertCategory({ ...category, id: generatedId("category"), name: `${category.name} Copy` });
    },
    [state.categories, upsertCategory]
  );

  const updateCompanySettings = useCallback(
    (settings: CompanySettings) => {
      setState((current) => {
        const next = { ...current, companySettings: { ...settings, updatedAt: new Date().toISOString() } };
        addAudit(next, {
          action: "Updated company settings",
          description: "Updated company settings.",
          newValue: settings
        });
        showToast({ type: "success", title: "Company settings saved" });
        return persist(next);
      });
    },
    [addAudit, persist, showToast]
  );

  const updateProfile = useCallback(
    (profile: Profile) => {
      setState((current) => {
        const next = {
          ...current,
          profiles: current.profiles.map((item) =>
            item.id === profile.id ? { ...profile, updatedAt: new Date().toISOString() } : item
          )
        };
        addAudit(next, {
          action: "Updated user",
          description: `Updated profile: ${profile.fullName}`,
          newValue: profile
        });
        showToast({ type: "success", title: "User updated", description: profile.fullName });
        return persist(next);
      });
    },
    [addAudit, persist, showToast]
  );

  const upsertPersonnel = useCallback(
    (personnel: PersonnelRecord) => {
      setState((current) => {
        const exists = current.personnel.some((item) => item.id === personnel.id);
        const next = { ...current };
        next.personnel = exists
          ? current.personnel.map((item) =>
              item.id === personnel.id ? { ...personnel, updatedAt: new Date().toISOString() } : item
            )
          : [{ ...personnel, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current.personnel];
        addAudit(next, {
          action: exists ? "Updated personnel" : "Added personnel",
          description: `${exists ? "Updated" : "Added"} personnel record: ${personnel.fullName}`,
          newValue: personnel
        });
        showToast({ type: "success", title: exists ? "Personnel updated" : "Personnel added", description: personnel.fullName });
        return persist(next);
      });
    },
    [addAudit, persist, showToast]
  );

  const deletePersonnel = useCallback(
    (personnelId: string) => {
      setState((current) => {
        const personnel = current.personnel.find((item) => item.id === personnelId);
        const next = {
          ...current,
          personnel: current.personnel.filter((item) => item.id !== personnelId)
        };
        addAudit(next, {
          action: "Deleted personnel",
          description: `Deleted personnel record: ${personnel?.fullName || personnelId}`,
          oldValue: personnel
        });
        showToast({ type: "warning", title: "Personnel deleted", description: personnel?.fullName });
        return persist(next);
      });
    },
    [addAudit, persist, showToast]
  );

  const navigate = useCallback((page: PageKey, planId?: string) => {
    setActivePage(page);
    setSelectedPlanId(planId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const value = useMemo(
    () => ({
      state,
      currentUser,
      toasts,
      login,
      logout,
      showToast,
      removeToast,
      resetDemoData,
      addPlan,
      updatePlan,
      duplicatePlan,
      deletePlan,
      setPlanStatus,
      approvePlan,
      generateSchedules,
      cancelSchedule,
      upsertCategory,
      duplicateCategory,
      updateCompanySettings,
      updateProfile,
      upsertPersonnel,
      deletePersonnel,
      navigate,
      activePage,
      selectedPlanId
    }),
    [
      state,
      currentUser,
      toasts,
      login,
      logout,
      showToast,
      removeToast,
      resetDemoData,
      addPlan,
      updatePlan,
      duplicatePlan,
      deletePlan,
      setPlanStatus,
      approvePlan,
      generateSchedules,
      cancelSchedule,
      upsertCategory,
      duplicateCategory,
      updateCompanySettings,
      updateProfile,
      upsertPersonnel,
      deletePersonnel,
      navigate,
      activePage,
      selectedPlanId
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) throw new Error("useAppData must be used within AppDataProvider");
  return context;
}
