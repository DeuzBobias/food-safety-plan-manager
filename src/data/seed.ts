import type {
  AppState,
  CompanySettings,
  FieldType,
  FrequencyType,
  MonitoringCategory,
  MonitoringPlan,
  PersonnelRecord,
  Profile,
  TemplateField
} from "../types";
import { generatedId, todayIso } from "../utils/dates";
import { generateSchedulesForPlan } from "../utils/schedule";

const now = "2026-05-26T00:00:00.000Z";

function templateField(
  label: string,
  fieldType: FieldType,
  sortOrder: number,
  options: string[] = [],
  isRequired = true,
  placeholder = ""
): TemplateField {
  return {
    id: generatedId("field"),
    fieldLabel: label,
    fieldType,
    isRequired,
    placeholder,
    helpText: "",
    options,
    validationRules: {},
    sortOrder,
    createdAt: now,
    updatedAt: now
  };
}

function category(
  id: string,
  name: string,
  description: string,
  frequencyType: FrequencyType,
  frequencyDetails: string,
  assignedRole: string,
  verifierRole: string,
  standard: string,
  defaultTemplate: TemplateField[]
): MonitoringCategory {
  return {
    id,
    name,
    description,
    defaultFrequencyType: frequencyType,
    defaultFrequencyDetails: frequencyDetails,
    defaultAssignedRole: assignedRole,
    defaultVerifierRole: verifierRole,
    defaultRequiredStandard: standard,
    defaultTemplate,
    isActive: true,
    createdAt: now,
    updatedAt: now
  };
}

export const seedProfiles: Profile[] = [
  {
    id: "profile_admin",
    fullName: "System Administrator",
    email: "admin@foodsafety.local",
    role: "Admin",
    position: "System Administrator",
    department: "Administration",
    status: "Active",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile_raffy",
    fullName: "Raffy Gonzales",
    email: "raffy@gonzalesvigan.local",
    role: "Owner / Top Management",
    position: "President / General Manager",
    department: "Top Management",
    status: "Active",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile_catherin",
    fullName: "Catherin A. Alviar",
    email: "catherin@gonzalesvigan.local",
    role: "Production Manager",
    position: "Food Safety Compliance Officer",
    department: "Production",
    status: "Active",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile_amanda",
    fullName: "Amanda Gonzales",
    email: "amanda@gonzalesvigan.local",
    role: "Supervisor",
    position: "Receiving Officer",
    department: "Receiving",
    status: "Active",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile_guard",
    fullName: "Guard on Duty",
    email: "guard@gonzalesvigan.local",
    role: "Staff Viewer",
    position: "Security Guard",
    department: "Personnel Entry",
    status: "Active",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile_maintenance",
    fullName: "Preventive Maintenance Officer",
    email: "maintenance@gonzalesvigan.local",
    role: "Staff Viewer",
    position: "Maintenance Officer",
    department: "Maintenance",
    status: "Active",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "profile_handlers",
    fullName: "Food Handlers FH1-FH8",
    email: "foodhandlers@gonzalesvigan.local",
    role: "Staff Viewer",
    position: "Production Food Handlers",
    department: "Production",
    status: "Active",
    createdAt: now,
    updatedAt: now
  }
];

export const seedCompanySettings: CompanySettings = {
  id: "company_4k",
  companyName: "4K Enterprise Corporation",
  businessName: "Gonzales Vigan Longganiza",
  address: "Capangpangan, Vigan City, Ilocos Sur",
  tin: "645-556-237",
  logoUrl: "",
  documentCodePrefix: "MRS",
  defaultPreparedBy: "Catherin A. Alviar",
  defaultReviewedBy: "Catherin A. Alviar",
  defaultApprovedBy: "Raffy Gonzales",
  productLines: ["Longganisa", "Bagnet", "Longganisa & Bagnet"],
  createdAt: now,
  updatedAt: now
};

export const seedPersonnel: PersonnelRecord[] = [
  {
    id: "personnel_fh1",
    personnelCode: "FH1",
    fullName: "Food Handler 1",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Compliant",
    lastCheckDate: "2026-05-26",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "Included in daily personnel hygiene monitoring during time-in.",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "personnel_fh2",
    personnelCode: "FH2",
    fullName: "Food Handler 2",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Compliant",
    lastCheckDate: "2026-05-26",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "No hygiene exception noted in current planning roster.",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "personnel_fh3",
    personnelCode: "FH3",
    fullName: "Food Handler 3",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Pending Check",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "Pending next daily time-in hygiene check.",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "personnel_fh4",
    personnelCode: "FH4",
    fullName: "Food Handler 4",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Compliant",
    lastCheckDate: "2026-05-26",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "Assigned to daily hygiene monitoring roster.",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "personnel_fh5",
    personnelCode: "FH5",
    fullName: "Food Handler 5",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Needs Attention",
    lastCheckDate: "2026-05-26",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "Follow-up reminder: verify PPE completeness before production entry.",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "personnel_fh6",
    personnelCode: "FH6",
    fullName: "Food Handler 6",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Compliant",
    lastCheckDate: "2026-05-26",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "No issue noted.",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "personnel_fh7",
    personnelCode: "FH7",
    fullName: "Food Handler 7",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Compliant",
    lastCheckDate: "2026-05-26",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "No issue noted.",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "personnel_fh8",
    personnelCode: "FH8",
    fullName: "Food Handler 8",
    position: "Production Food Handler",
    department: "Production",
    productLine: "Longganisa & Bagnet",
    employmentStatus: "Active",
    monitoringStatus: "Compliant",
    lastCheckDate: "2026-05-26",
    nextCheckDate: "2026-05-27",
    assignedCheckerId: "profile_guard",
    verifierId: "profile_raffy",
    notes: "No issue noted.",
    createdAt: now,
    updatedAt: now
  }
];

export const preventiveMaintenanceTemplate = [
  templateField("Date", "Date", 1),
  templateField("Equipment Serviced", "Long text / remarks", 2),
  templateField("Activity Done", "Long text / remarks", 3),
  templateField("Remarks", "Long text / remarks", 4, [], false)
];

export const temperatureTemplate = [
  templateField("Date", "Date", 1),
  templateField("Location", "Text", 2),
  templateField("6:00 AM Temperature", "Temperature", 3, [], true, "-18C to -20C"),
  templateField("12:00 PM Temperature", "Temperature", 4, [], true, "-19C to -21C"),
  templateField("6:00 PM Temperature", "Temperature", 5, [], true, "-19C to -20C"),
  templateField("Remarks", "Long text / remarks", 6, [], false)
];

export const receivingTemplate = [
  templateField("Date", "Date", 1),
  templateField("Product Received", "Text", 2),
  templateField("Specification", "Long text / remarks", 3),
  templateField("Quantity", "Number", 4),
  templateField("Sampling Result", "Select", 5, ["Passed", "Conditional", "Failed"]),
  templateField("Remarks", "Long text / remarks", 6, [], false)
];

export const operationsTemplate = [
  templateField("Date", "Date", 1),
  templateField("Product Processed", "Text", 2),
  templateField("Time of Inspection", "Time", 3),
  templateField("Observations", "Long text / remarks", 4),
  templateField("Corrective Action, if any", "Long text / remarks", 5, [], false),
  templateField("Remarks", "Long text / remarks", 6, [], false)
];

export const hygieneTemplate = [
  templateField("Date", "Date", 1),
  templateField("Personnel / Food Handler ID", "Text", 2, [], true, "FH1-FH8"),
  templateField("Uniform Compliance", "Checkbox", 3),
  templateField("Nails Compliance", "Checkbox", 4),
  templateField("Hairnet Compliance", "Checkbox", 5),
  templateField("PPE Compliance", "Checkbox", 6),
  templateField("Temperature / Illness Check", "Select", 7, ["Fit to work", "For observation", "Not fit to work"]),
  templateField("Remarks", "Long text / remarks", 8, [], false)
];

export const cleaningTemplate = [
  templateField("Date", "Date", 1),
  templateField("Type of Cleaning", "Select", 2, ["Daily Cleaning", "General Cleaning"]),
  templateField("Area Covered", "Long text / remarks", 3),
  templateField("Cleaning Agents Used", "Text", 4),
  templateField("Remarks", "Long text / remarks", 5, [], false)
];

export const seedCategories: MonitoringCategory[] = [
  category(
    "cat_maintenance",
    "Preventive Maintenance Record",
    "Plans for routine equipment inspection, lubrication, calibration checks, sanitation checks, and maintenance readiness.",
    "Weekly",
    "Every Sunday afternoon",
    "Preventive Maintenance Officer",
    "General Manager",
    "Equipment must remain functional and in good condition.",
    preventiveMaintenanceTemplate
  ),
  category(
    "cat_temperature",
    "Daily Temperature Monitoring Record",
    "Plans for raw material freezer temperature checks at fixed times during the day.",
    "Multiple Times Per Day",
    "6:00 AM, 12:00 PM, 6:00 PM",
    "Assigned Temperature Monitor",
    "General Manager",
    "Freezer temperature must remain at -18C or below.",
    temperatureTemplate
  ),
  category(
    "cat_receiving",
    "Receiving of Raw Materials",
    "Plans for receiving checks on frozen meat and other raw materials before acceptance.",
    "Weekly",
    "Every Saturday at 7:00 AM",
    "Receiving Officer",
    "General Manager",
    "Raw materials must pass sensory and temperature checks.",
    receivingTemplate
  ),
  category(
    "cat_operations",
    "Manufacturing Operations Monitoring",
    "Plans for GMP, process-flow, and worker practice monitoring during production operations.",
    "Daily",
    "Daily, Monday to Saturday, random spot check",
    "Production Manager",
    "General Manager",
    "Workers must follow GMP and approved process flow.",
    operationsTemplate
  ),
  category(
    "cat_hygiene",
    "Personnel Hygiene Monitoring",
    "Plans for food handler hygiene, PPE, and illness screening during time-in.",
    "Daily",
    "Daily during time-in",
    "Guard on Duty",
    "General Manager",
    "Personnel must comply with hygiene, PPE, and illness checks.",
    hygieneTemplate
  ),
  category(
    "cat_cleaning",
    "Cleaning and Sanitation Record",
    "Plans for daily post-production cleaning and weekly general cleaning.",
    "Custom",
    "Daily after production, 4:00 PM onwards; General cleaning every Saturday afternoon",
    "Food Handlers",
    "General Manager",
    "Production area, equipment, utensils, floors, vats, and tables must be properly cleaned.",
    cleaningTemplate
  )
];

function plan(input: Omit<MonitoringPlan, "createdAt" | "updatedAt" | "createdBy" | "status"> & { status?: MonitoringPlan["status"] }): MonitoringPlan {
  return {
    ...input,
    status: input.status || "Active",
    createdBy: "profile_catherin",
    createdAt: now,
    updatedAt: now
  };
}

export const seedPlans: MonitoringPlan[] = [
  plan({
    id: "plan_maintenance",
    categoryId: "cat_maintenance",
    title: "Weekly Preventive Maintenance for Production Equipment",
    description: "Maintain meat processing and freezer equipment for reliable food safety operations.",
    productLine: "Longganisa & Bagnet",
    location: "Production and cold storage areas",
    equipment: "Meat slicer, meat grinder, meat mixer, meat stuffer, impulse sealer, walk-in freezer, 3 chest freezers, 3 cooking vats",
    department: "Maintenance",
    assignedPersonnelId: "profile_maintenance",
    assignedRole: "Preventive Maintenance Officer",
    verifierId: "profile_raffy",
    approverId: "profile_raffy",
    frequencyType: "Weekly",
    frequencyDetails: "Every Sunday afternoon",
    dueTimes: ["13:00"],
    daysOfWeek: [0],
    startDate: "2025-10-01",
    requiredStandard: "Equipment must remain functional and in good condition.",
    acceptanceCriteria: "No equipment safety issue; critical equipment remains operational.",
    instructions: "Inspect motors, blades, belts, wiring, lubrication status, freezer condition, and sanitation readiness.",
    riskLevel: "High",
    approvedBy: "profile_raffy",
    approvedAt: now
  }),
  plan({
    id: "plan_temperature",
    categoryId: "cat_temperature",
    title: "Walk-in Freezer Raw Materials Temperature Monitoring",
    description: "Define the daily freezer temperature checks needed before later execution records are captured.",
    productLine: "Longganisa & Bagnet",
    location: "Walk-in Freezer for Raw Materials",
    equipment: "Walk-in freezer",
    department: "Cold Storage",
    assignedPersonnelId: "profile_raffy",
    assignedRole: "Temperature Monitor",
    verifierId: "profile_raffy",
    approverId: "profile_raffy",
    frequencyType: "Multiple Times Per Day",
    frequencyDetails: "6:00 AM, 12:00 PM, 6:00 PM",
    dueTimes: ["06:00", "12:00", "18:00"],
    daysOfWeek: [],
    startDate: "2025-10-01",
    requiredStandard: "Freezer temperature must remain at -18C or below.",
    acceptanceCriteria: "Temperature readings remain at or below -18C.",
    instructions: "Record readings at all required times and note any variance from the required range.",
    riskLevel: "Critical",
    approvedBy: "profile_raffy",
    approvedAt: now
  }),
  plan({
    id: "plan_receiving",
    categoryId: "cat_receiving",
    title: "Saturday Receiving Plan for Imported Frozen Meat",
    description: "Plan receiving inspection for frozen pork cuts and other raw materials.",
    productLine: "Longganisa & Bagnet",
    location: "Receiving Area",
    department: "Receiving",
    assignedPersonnelId: "profile_amanda",
    assignedRole: "Receiving Officer",
    verifierId: "profile_raffy",
    approverId: "profile_raffy",
    frequencyType: "Weekly",
    frequencyDetails: "Every Saturday at 7:00 AM",
    dueTimes: ["07:00"],
    daysOfWeek: [6],
    startDate: "2025-10-01",
    requiredStandard: "Raw materials must pass sensory and temperature checks.",
    acceptanceCriteria: "Specification, quantity, sensory condition, and temperature pass the acceptance criteria.",
    instructions: "Check product specification, quantity, sensory result, and receiving temperature before acceptance.",
    riskLevel: "High",
    approvedBy: "profile_raffy",
    approvedAt: now
  }),
  plan({
    id: "plan_operations",
    categoryId: "cat_operations",
    title: "Daily Manufacturing Operations GMP Monitoring",
    description: "Plan random spot checks for GMP compliance and process flow adherence during production.",
    productLine: "Longganisa & Bagnet",
    location: "Production Area",
    department: "Production",
    assignedPersonnelId: "profile_catherin",
    assignedRole: "Production Manager",
    verifierId: "profile_raffy",
    approverId: "profile_raffy",
    frequencyType: "Daily",
    frequencyDetails: "Daily, Monday to Saturday, random spot check",
    dueTimes: ["10:00"],
    daysOfWeek: [1, 2, 3, 4, 5, 6],
    startDate: "2025-10-01",
    requiredStandard: "Workers must follow GMP and approved process flow.",
    acceptanceCriteria: "Workers wear hairnets, gloves, and clean aprons; production process flow is followed.",
    instructions: "Perform random daily spot checks and document observed compliance or needed correction.",
    riskLevel: "High",
    approvedBy: "profile_raffy",
    approvedAt: now
  }),
  plan({
    id: "plan_hygiene",
    categoryId: "cat_hygiene",
    title: "Daily Personnel Hygiene and Fit-to-Work Monitoring",
    description: "Plan time-in screening for food handler hygiene, PPE, temperature, cough, and illness checks.",
    productLine: "Longganisa & Bagnet",
    location: "Personnel Entry Area",
    department: "Personnel Entry",
    assignedPersonnelId: "profile_guard",
    assignedRole: "Guard on Duty",
    verifierId: "profile_raffy",
    approverId: "profile_raffy",
    frequencyType: "Daily",
    frequencyDetails: "Daily during time-in",
    dueTimes: ["06:30"],
    daysOfWeek: [],
    startDate: "2025-10-01",
    requiredStandard: "Personnel must comply with hygiene, PPE, and illness checks.",
    acceptanceCriteria: "All food handlers are compliant and fit to work before entering production.",
    instructions: "Check FH1-FH8 for uniform, nails, hairnet, PPE, temperature, cough, and illness symptoms.",
    riskLevel: "Critical",
    approvedBy: "profile_raffy",
    approvedAt: now
  }),
  plan({
    id: "plan_cleaning",
    categoryId: "cat_cleaning",
    title: "Cleaning and Sanitation Planning for Production Areas",
    description: "Plan daily cleaning after production and Saturday general cleaning for the full facility.",
    productLine: "Longganisa & Bagnet",
    location: "Production area and full facility",
    equipment: "Equipment, utensils, floors, vats, tables, freezers, walls, drainage, ceilings",
    department: "Production",
    assignedPersonnelId: "profile_handlers",
    assignedRole: "Food Handlers FH1-FH8",
    verifierId: "profile_raffy",
    approverId: "profile_raffy",
    frequencyType: "Custom",
    frequencyDetails: "Daily after production, 4:00 PM onwards; General cleaning every Saturday afternoon",
    dueTimes: ["16:00", "13:00"],
    daysOfWeek: [],
    startDate: "2025-10-01",
    requiredStandard: "Production area, equipment, utensils, floors, vats, and tables must be properly cleaned.",
    acceptanceCriteria: "Daily cleaning completed after production; general cleaning passes visual inspection.",
    instructions: "Use approved detergent, chlorine solution, chlorinated water, or degreaser as appropriate.",
    riskLevel: "Critical",
    approvedBy: "profile_raffy",
    approvedAt: now
  }),
  plan({
    id: "plan_draft_label_review",
    categoryId: "cat_operations",
    title: "Draft Label and Batch Code Monitoring Plan",
    description: "Draft plan for later approval before use in execution.",
    productLine: "Longganisa",
    location: "Packing Area",
    department: "Packing",
    assignedPersonnelId: "",
    assignedRole: "Packing Supervisor",
    verifierId: "",
    frequencyType: "Daily",
    frequencyDetails: "Before start of packing",
    dueTimes: ["08:00"],
    daysOfWeek: [1, 2, 3, 4, 5, 6],
    startDate: todayIso(),
    requiredStandard: "All labels and batch codes must match the approved production schedule.",
    acceptanceCriteria: "Correct product label, date mark, and batch code are used.",
    instructions: "Assign personnel and verifier before activation.",
    riskLevel: "Medium",
    status: "Draft"
  }),
  plan({
    id: "plan_pending_supplier",
    categoryId: "cat_receiving",
    title: "Supplier Document Completeness Review",
    description: "Pending approval plan for weekly supplier document checks.",
    productLine: "Bagnet",
    location: "Receiving Office",
    department: "Receiving",
    assignedPersonnelId: "profile_amanda",
    assignedRole: "Receiving Officer",
    verifierId: "profile_catherin",
    approverId: "profile_raffy",
    frequencyType: "Weekly",
    frequencyDetails: "Every Monday at 8:00 AM",
    dueTimes: ["08:00"],
    daysOfWeek: [1],
    startDate: todayIso(),
    requiredStandard: "Supplier documents must be complete before raw materials are accepted into production.",
    acceptanceCriteria: "Delivery receipt, certificate or declaration, and product specification are complete.",
    instructions: "Submit for owner approval before activation.",
    riskLevel: "Medium",
    status: "Pending Approval"
  })
];

function fieldsForPlans(): TemplateField[] {
  return seedPlans.flatMap((planItem) => {
    const categoryItem = seedCategories.find((item) => item.id === planItem.categoryId);
    return (categoryItem?.defaultTemplate || []).map((field) => ({
      ...field,
      id: generatedId("field"),
      planId: planItem.id,
      createdAt: now,
      updatedAt: now
    }));
  });
}

export function createInitialState(): AppState {
  const current = new Date();
  const month = current.getMonth() + 1;
  const year = current.getFullYear();
  const fields = fieldsForPlans();
  const schedules = seedPlans.flatMap((item) => generateSchedulesForPlan(item, month, year, "profile_catherin"));

  return {
    profiles: seedProfiles,
    personnel: seedPersonnel,
    companySettings: seedCompanySettings,
    categories: seedCategories,
    plans: seedPlans,
    fields,
    schedules,
    auditLogs: [
      {
        id: "audit_seed",
        action: "Seeded system",
        description: "Created demo PLAN records based on the monitoring records summary.",
        performedBy: "profile_admin",
        createdAt: now
      }
    ],
    monthlySummaries: []
  };
}
