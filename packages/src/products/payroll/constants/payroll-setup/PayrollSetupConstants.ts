import type { PayrollSetupListKey, PayrollSetupTab } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

export const PayrollSetupStorageKey = "mock.companyPayrollSetup";
export const PayFrequencyOptions = ["Monthly", "Semi-monthly", "Bi-weekly", "Weekly"] as const;
export const CutoffOptions = ["1–15 / 16–end of month", "5–20 / 21–4", "Custom schedule"] as const;

export const PayrollSetupTabs: { id: PayrollSetupTab; label: string }[] = [
  { id: "organization", label: "Organization" },
  { id: "policies", label: "Payroll & timekeeping rules" },
  { id: "payroll", label: "Payroll calendar" },
  { id: "attendance", label: "Schedules & shifts" },
  { id: "leave", label: "Leave types" },
  { id: "holidays", label: "Holidays" },
  { id: "ledgers", label: "Ledger types" },
  { id: "statutory", label: "Statutory references" },
  { id: "banking", label: "Bank & payments" },
  { id: "signatories", label: "Signatories" },
];

export type PayrollListField = {
  key: string;
  label: string;
  helper?: string;
  type?: "date" | "month" | "time" | "number" | "account";
  options?: readonly string[];
  optionsFrom?: "payrollGroups" | "shifts";
  section?: string;
  required?: boolean;
};
export type PayrollListDefinition = {
  key: PayrollSetupListKey;
  title: string;
  description: string;
  fields: PayrollListField[];
};

const YesNoOptions = ["Yes", "No"] as const;
const ActiveStatusOptions = ["Active", "Inactive"] as const;
const DeductionCutoffOptions = ["1st cutoff", "2nd cutoff", "Both"] as const;

export const PayrollPolicyFields: PayrollListField[] = [
  { key: "code", label: "Policy code", section: "Group and version", required: true },
  { key: "name", label: "Policy name", required: true },
  { key: "groupCode", label: "Payroll group", optionsFrom: "payrollGroups", required: true },
  { key: "effectiveDate", label: "Effective from", type: "date", required: true },
  { key: "category", label: "Category", helper: "Optional reference for your team." },
  { key: "scheduleType", label: "Schedule type", section: "Timekeeping", options: ["Fixed", "Flexible", "Weekly group", "Individual"] },
  { key: "timekeepingProcess", label: "Timekeeping process", options: ["Upload logs", "Summary"], required: true },
  { key: "lateMethod", label: "Late computation", options: ["Actual minutes", "Rounded", "Grace period"] },
  { key: "graceMinutes", label: "Grace period (minutes)", type: "number", helper: "Allowed late minutes for this payroll group." },
  { key: "undertimeMethod", label: "Undertime computation", options: ["Actual minutes", "Rounded"] },
  { key: "applyBreaktime", label: "Apply breaktime", options: YesNoOptions },
  { key: "minimumHoursBeforeBreak", label: "Minimum hours before break", type: "number" },
  { key: "breakMinutes", label: "Break duration (minutes)", type: "number" },
  { key: "allowOvertime", label: "Allow overtime", section: "Overtime and premiums", options: YesNoOptions },
  { key: "minimumOtMinutes", label: "Minimum OT (minutes)", type: "number" },
  { key: "allowEarlyOt", label: "Allow early OT", options: YesNoOptions },
  { key: "minimumEarlyOtMinutes", label: "Minimum early OT (minutes)", type: "number" },
  { key: "fillShiftBeforeEarlyOt", label: "Fill shift before early OT", options: YesNoOptions },
  { key: "allowNightDifferential", label: "Allow night differential", options: YesNoOptions },
  { key: "minimumNdMinutes", label: "Minimum ND (minutes)", type: "number" },
  { key: "allowRestDayOt", label: "Allow rest-day OT", options: YesNoOptions },
  { key: "allowHolidayWork", label: "Allow holiday work", options: YesNoOptions },
  { key: "payrollFactor", label: "Payroll factor / divisor", section: "Payroll and leave policy", type: "number" },
  { key: "sssCutoff", label: "SSS deduction cutoff", options: DeductionCutoffOptions },
  { key: "philhealthCutoff", label: "PhilHealth deduction cutoff", options: DeductionCutoffOptions },
  { key: "pagibigCutoff", label: "Pag-IBIG deduction cutoff", options: DeductionCutoffOptions },
  { key: "taxMethod", label: "Tax computation", options: ["Annualized", "Per cutoff", "Fixed"] },
  { key: "leaveCreditMinimum", label: "Leave credit minimum", type: "number" },
  { key: "leaveCreditMaximum", label: "Leave credit maximum", type: "number" },
  { key: "incrementLeaveCredit", label: "Increment leave credit", options: YesNoOptions },
  { key: "leaveResetPeriod", label: "Leave reset period", options: ["Calendar year", "Anniversary", "No reset"] },
];

export const PayrollListDefinitions: PayrollListDefinition[] = [
  {
    key: "branches",
    title: "Branches",
    description: "Locations where employees work.",
    fields: [
      { key: "name", label: "Branch name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "location", label: "Location" },
      { key: "status", label: "Status", options: ["Active", "Inactive"] },
    ],
  },
  {
    key: "organizationGroups",
    title: "Organization groups",
    description: "Company groups used in employee assignments.",
    fields: [
      { key: "name", label: "Group name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  },
  {
    key: "departments",
    title: "Departments",
    description: "Core organizational departments.",
    fields: [
      { key: "name", label: "Department name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "status", label: "Status", options: ["Active", "Inactive"] },
    ],
  },
  {
    key: "teams",
    title: "Sections and teams",
    description: "Teams grouped under departments.",
    fields: [
      { key: "name", label: "Team name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "department", label: "Department" },
    ],
  },
  {
    key: "positions",
    title: "Positions and job levels",
    description: "Roles used in employee records.",
    fields: [
      { key: "name", label: "Position", required: true },
      { key: "code", label: "Code", required: true },
      { key: "jobLevel", label: "Job level" },
    ],
  },
  {
    key: "costCenters",
    title: "Cost centers",
    description: "Allocate payroll costs by center.",
    fields: [
      { key: "name", label: "Cost center", required: true },
      { key: "code", label: "Code", required: true },
    ],
  },
  ...(["organizationLevels", "areas", "divisions"] as const).map((key) => ({
    key,
    title: { organizationLevels: "Organization levels", areas: "Areas", divisions: "Divisions" }[key],
    description: "Coded organization reference for employee assignment and payroll scope.",
    fields: [
      { key: "code", label: "Code", required: true },
      { key: "name", label: "Description", required: true },
      { key: "parentCode", label: "Parent code" },
      { key: "groupCode", label: "Payroll group", optionsFrom: "payrollGroups" as const },
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  })),
  {
    key: "payrollGroups",
    title: "Payroll groups",
    description: "Group employees by pay frequency.",
    fields: [
      { key: "name", label: "Group name", required: true },
      { key: "code", label: "Group code", required: true },
      { key: "frequency", label: "Frequency", options: PayFrequencyOptions, required: true },
      { key: "province", label: "Province" },
      { key: "city", label: "City" },
      { key: "status", label: "Status", options: ["Active", "Inactive"] },
    ],
  },
  {
    key: "policies",
    title: "Payroll and timekeeping policies",
    description: "Choose the rules your company uses. Related details appear only when needed; this preview does not calculate DTR or pay.",
    fields: PayrollPolicyFields,
  },
  {
    key: "periodTemplates",
    title: "Payroll period templates",
    description: "Reusable cutoff and payout patterns only; actual periods are not generated by this preview.",
    fields: [
      { key: "code", label: "Template code", required: true },
      { key: "name", label: "Template name", required: true },
      { key: "frequency", label: "Period type", options: PayFrequencyOptions, required: true },
      { key: "firstCutoff", label: "First cutoff (start–end)", required: true },
      { key: "firstPayoutDay", label: "First payout day", required: true },
      { key: "secondCutoff", label: "Second cutoff (start–end)" },
      { key: "secondPayoutDay", label: "Second payout day" },
      { key: "effectiveYear", label: "Generation year", required: true },
    ],
  },
  {
    key: "periods",
    title: "Payroll periods (draft preview)",
    description: "Enter actual period dates for review. Posting and locking are not available in this mock.",
    fields: [
      { key: "code", label: "Period code", required: true },
      { key: "name", label: "Period name", required: true },
      { key: "groupCode", label: "Payroll group", optionsFrom: "payrollGroups", required: true },
      { key: "dateFrom", label: "Date from", type: "date", required: true },
      { key: "dateTo", label: "Date to", type: "date", required: true },
      { key: "cutoff", label: "Cutoff", options: ["First", "Second", "Special"] },
      { key: "payrollMonth", label: "Payroll month", type: "month" },
      { key: "payDate", label: "Pay date", type: "date", required: true },
    ],
  },
  {
    key: "calendars",
    title: "Work calendars",
    description: "Calendar date range and Saturday-off policy only; no dates are generated yet.",
    fields: [
      { key: "name", label: "Calendar name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "dateFrom", label: "Date from", type: "date", required: true },
      { key: "dateTo", label: "Date to", type: "date", required: true },
      { key: "saturdayOff", label: "Saturday off", options: YesNoOptions },
    ],
  },
  {
    key: "schedules",
    title: "Work schedules",
    description: "Schedules employees can use for attendance and payroll computation.",
    fields: [
      { key: "name", label: "Schedule name" },
      { key: "code", label: "Shift code" },
      { key: "groupCode", label: "Payroll group", optionsFrom: "payrollGroups" },
      { key: "start", label: "Start", type: "time" },
      { key: "end", label: "End", type: "time" },
      { key: "regularHours", label: "Regular hours", type: "number" },
      { key: "break", label: "Break" },
      { key: "morningBreak", label: "Morning break", type: "time" },
      { key: "nightBreak", label: "Night break", type: "time" },
      { key: "overnight", label: "Overnight shift", options: ["No", "Yes"] },
      { key: "status", label: "Status", options: ["Active", "Inactive"] },
    ],
  },
  {
    key: "weeklySchedules",
    title: "Weekly schedule groups",
    description: "Assign shift codes or REST DAY by weekday; employee assignments come later.",
    fields: [
      { key: "name", label: "Schedule group name", required: true },
      { key: "code", label: "Group code", required: true },
      { key: "groupCode", label: "Payroll group", optionsFrom: "payrollGroups", required: true },
      ...(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const).map((day) => ({
        key: day.toLowerCase(),
        label: day,
        optionsFrom: "shifts" as const,
        required: true,
      })),
      { key: "expectedHours", label: "Expected weekly hours", type: "number" },
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  },
  {
    key: "leaveTypes",
    title: "Leave types",
    description: "Company-approved leave codes; balances and payroll treatment need a later integration.",
    fields: [
      { key: "code", label: "Leave code", required: true },
      { key: "name", label: "Description", required: true },
      { key: "payTreatment", label: "Pay treatment", options: ["With pay", "Without pay"], required: true },
      { key: "status", label: "Status", options: ["Active", "Inactive"], required: true },
    ],
  },
  {
    key: "holidays",
    title: "Holiday calendar",
    description: "Dates used by pay-date and attendance rules.",
    fields: [
      { key: "name", label: "Holiday name", required: true },
      { key: "date", label: "Date", type: "date", required: true },
      { key: "type", label: "Type", options: ["Regular holiday", "Special non-working holiday", "Special working holiday"], required: true },
      { key: "scope", label: "Scope", options: ["All company", "Selected groups", "Local"], required: true },
      { key: "recurring", label: "Repeats yearly", options: ["No", "Yes"] },
      { key: "province", label: "Province / locality" },
      { key: "city", label: "City" },
      { key: "groupCode", label: "Payroll group", optionsFrom: "payrollGroups" },
    ],
  },
  {
    key: "ledgerTypes",
    title: "Payroll ledger types",
    description: "Draft income, deduction, and adjustment definitions; amounts and statutory treatment are not calculated here.",
    fields: [
      { key: "kind", label: "Ledger kind", options: ["Income", "Deduction", "Adjustment"], required: true },
      { key: "code", label: "Code", required: true },
      { key: "name", label: "Description", required: true },
      { key: "entryType", label: "Type", options: ["System", "Recurring", "Manual", "Loan", "Adjustment"] },
      {
        key: "calculationMethod",
        label: "Calculation method",
        options: ["Fixed amount", "Rate × hours", "Rate × days", "Formula", "Balance schedule"],
      },
      { key: "rate", label: "Rate", type: "number" },
      { key: "cutoff", label: "Cutoff", options: ["All", "1st cutoff", "2nd cutoff"] },
      { key: "taxable", label: "Taxable", options: YesNoOptions },
      { key: "includeInSss", label: "Include in SSS", options: YesNoOptions },
      { key: "includeInPhilhealth", label: "Include in PhilHealth", options: YesNoOptions },
      { key: "includeInPagibig", label: "Include in Pag-IBIG", options: YesNoOptions },
      { key: "includeInThirteenthMonth", label: "Include in 13th month", options: YesNoOptions },
      { key: "accountCode", label: "Accounting code" },
      { key: "accountTitle", label: "Accounting title" },
    ],
  },
  {
    key: "statutoryReferences",
    title: "Government table references",
    description: "Metadata only. Official rate rows and workbooks are not loaded in this frontend preview.",
    fields: [
      { key: "institution", label: "Institution", options: ["SSS", "PhilHealth", "Pag-IBIG", "Withholding Tax"], required: true },
      { key: "code", label: "Version / reference ID", required: true },
      { key: "effectiveDate", label: "Effective from", type: "date", required: true },
      { key: "name", label: "Official source / notes" },
    ],
  },
  {
    key: "banks",
    title: "Bank & payments",
    description: "Disbursement accounts for payroll payments. Only the final four account digits are saved in this mock.",
    fields: [
      { key: "bank", label: "Bank", required: true },
      { key: "accountName", label: "Account name", required: true },
      { key: "accountNumber", label: "Account number", type: "account", required: true, helper: "Only the final four digits are kept in this mock." },
      { key: "purpose", label: "Purpose" },
    ],
  },
  {
    key: "signatories",
    title: "Authorized signatories",
    description: "People authorized for payroll approvals and government documents.",
    fields: [
      { key: "name", label: "Full name", required: true },
      { key: "title", label: "Title" },
      { key: "authority", label: "Authority", required: true, helper: "For example, payroll approval or government documents." },
    ],
  },
];

export const PayrollSetupProgressKeys: PayrollSetupListKey[] = [
  "branches",
  "organizationGroups",
  "departments",
  "payrollGroups",
  "policies",
  "periodTemplates",
  "periods",
  "calendars",
  "schedules",
  "weeklySchedules",
  "leaveTypes",
  "holidays",
  "ledgerTypes",
  "statutoryReferences",
  "banks",
  "signatories",
];

export const PayrollTabListKeys: Record<PayrollSetupTab, PayrollSetupListKey[]> = {
  organization: [
    "branches",
    "organizationGroups",
    "departments",
    "teams",
    "positions",
    "costCenters",
    "organizationLevels",
    "areas",
    "divisions",
    "payrollGroups",
  ],
  policies: ["policies"],
  payroll: ["periodTemplates", "periods"],
  attendance: ["calendars", "schedules", "weeklySchedules"],
  leave: ["leaveTypes"],
  holidays: ["holidays"],
  ledgers: ["ledgerTypes"],
  statutory: ["statutoryReferences"],
  banking: ["banks"],
  signatories: ["signatories"],
};
