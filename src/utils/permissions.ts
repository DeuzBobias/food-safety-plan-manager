import type { MonitoringPlan, PageKey, Profile, UserRole } from "../types";

const manageAllRoles: UserRole[] = ["Admin", "Owner / Top Management"];
const planEditorRoles: UserRole[] = ["Admin", "Owner / Top Management", "Production Manager"];

export function canManageEverything(role: UserRole): boolean {
  return role === "Admin";
}

export function canApprovePlans(role: UserRole): boolean {
  return role === "Admin" || role === "Owner / Top Management";
}

export function canCreatePlans(role: UserRole): boolean {
  return planEditorRoles.includes(role);
}

export function canArchivePlans(role: UserRole): boolean {
  return role === "Admin" || role === "Owner / Top Management" || role === "Production Manager";
}

export function canDeletePlans(role: UserRole): boolean {
  return role === "Admin";
}

export function canManagePersonnel(role: UserRole): boolean {
  return ["Admin", "Owner / Top Management", "Production Manager"].includes(role);
}

export function canEditPlan(user: Profile, plan: MonitoringPlan): boolean {
  if (manageAllRoles.includes(user.role)) return plan.status !== "Archived";
  if (user.role === "Production Manager") return plan.status !== "Archived";
  return false;
}

export function canViewPlan(user: Profile, plan: MonitoringPlan): boolean {
  if (["Admin", "Owner / Top Management", "Production Manager"].includes(user.role)) return true;
  if (user.role === "Supervisor") return plan.verifierId === user.id;
  return plan.assignedPersonnelId === user.id;
}

export function pageAllowed(page: PageKey, role: UserRole): boolean {
  if (role === "Admin") return true;
  if (page === "users" || page === "settings" || page === "audit-logs") return role === "Owner / Top Management";
  if (page === "categories") return ["Owner / Top Management", "Production Manager"].includes(role);
  if (page === "personnel-monitoring") return ["Owner / Top Management", "Production Manager", "Supervisor"].includes(role);
  if (page === "plan-create" || page === "plan-edit") return canCreatePlans(role);
  return true;
}
