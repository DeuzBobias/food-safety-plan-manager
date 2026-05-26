export type UserRole =
  | "Admin"
  | "Owner / Top Management"
  | "Production Manager"
  | "Supervisor"
  | "Staff Viewer";

export type ProfileStatus = "Active" | "Inactive";
export type PlanStatus = "Draft" | "Pending Approval" | "Active" | "Inactive" | "Archived";
export type RiskLevel = "Low" | "Medium" | "High" | "Critical";
export type FrequencyType =
  | "Daily"
  | "Weekly"
  | "Monthly"
  | "Specific Days"
  | "Multiple Times Per Day"
  | "Custom";

export type FieldType =
  | "Text"
  | "Number"
  | "Date"
  | "Time"
  | "Temperature"
  | "Select"
  | "Multi-select"
  | "Checkbox"
  | "Long text / remarks"
  | "File upload placeholder";

export type ScheduleStatus = "Upcoming" | "Due Today" | "Overdue" | "Cancelled" | "Completed Placeholder";
export type SummaryStatus = "Draft" | "Prepared" | "Reviewed" | "Approved";
export type PersonnelMonitoringStatus = "Compliant" | "Needs Attention" | "Restricted" | "Pending Check";

export interface Profile {
  id: string;
  authUserId?: string;
  fullName: string;
  email: string;
  role: UserRole;
  position: string;
  department: string;
  status: ProfileStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CompanySettings {
  id: string;
  companyName: string;
  businessName: string;
  address: string;
  tin: string;
  logoUrl?: string;
  documentCodePrefix: string;
  defaultPreparedBy: string;
  defaultReviewedBy: string;
  defaultApprovedBy: string;
  productLines: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TemplateField {
  id: string;
  planId?: string;
  fieldLabel: string;
  fieldType: FieldType;
  isRequired: boolean;
  placeholder: string;
  helpText: string;
  options: string[];
  validationRules: Record<string, string | number | boolean>;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MonitoringCategory {
  id: string;
  name: string;
  description: string;
  defaultFrequencyType: FrequencyType;
  defaultFrequencyDetails: string;
  defaultAssignedRole: string;
  defaultVerifierRole: string;
  defaultRequiredStandard: string;
  defaultTemplate: TemplateField[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MonitoringPlan {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  productLine: string;
  location: string;
  equipment?: string;
  department?: string;
  assignedPersonnelId: string;
  assignedRole: string;
  verifierId: string;
  approverId?: string;
  frequencyType: FrequencyType;
  frequencyDetails: string;
  dueTimes: string[];
  daysOfWeek: number[];
  dayOfMonth?: number;
  startDate: string;
  endDate?: string;
  requiredStandard: string;
  acceptanceCriteria: string;
  instructions: string;
  riskLevel: RiskLevel;
  status: PlanStatus;
  createdBy: string;
  updatedBy?: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MonitoringSchedule {
  id: string;
  planId: string;
  categoryId: string;
  dueDate: string;
  dueTime?: string;
  assignedPersonnelId: string;
  verifierId: string;
  status: ScheduleStatus;
  generatedBy: string;
  generatedForMonth: number;
  generatedForYear: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlanAuditLog {
  id: string;
  planId?: string;
  action: string;
  description: string;
  performedBy: string;
  oldValue?: unknown;
  newValue?: unknown;
  createdAt: string;
}

export interface MonthlyPlanSummary {
  id: string;
  month: number;
  year: number;
  periodStart: string;
  periodEnd: string;
  totalPlans: number;
  totalSchedules: number;
  preparedBy: string;
  reviewedBy: string;
  approvedBy: string;
  status: SummaryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PersonnelRecord {
  id: string;
  personnelCode: string;
  fullName: string;
  position: string;
  department: string;
  productLine: string;
  employmentStatus: ProfileStatus;
  monitoringStatus: PersonnelMonitoringStatus;
  lastCheckDate?: string;
  nextCheckDate?: string;
  assignedCheckerId?: string;
  verifierId?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  profiles: Profile[];
  personnel: PersonnelRecord[];
  companySettings: CompanySettings;
  categories: MonitoringCategory[];
  plans: MonitoringPlan[];
  fields: TemplateField[];
  schedules: MonitoringSchedule[];
  auditLogs: PlanAuditLog[];
  monthlySummaries: MonthlyPlanSummary[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: "success" | "error" | "info" | "warning";
}

export type PageKey =
  | "dashboard"
  | "plans"
  | "plan-create"
  | "plan-edit"
  | "plan-view"
  | "personnel-monitoring"
  | "categories"
  | "template-builder"
  | "calendar"
  | "schedules"
  | "monthly-summary"
  | "settings"
  | "users"
  | "audit-logs";
