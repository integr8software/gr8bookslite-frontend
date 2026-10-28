import type { PayrollSetupListKey, PayrollSetupTab } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

export const PayrollSetupStorageKey = "mock.companyPayrollSetup";
export const PayFrequencyOptions = ["Monthly", "Semi-monthly", "Bi-weekly", "Weekly"] as const;
export const CutoffOptions = ["1–15 / 16–end of month", "5–20 / 21–4", "Custom schedule"] as const;

export const PayrollSetupTabs: { id: PayrollSetupTab; label: string }[] = [
  { id: "organization", label: "Organization" },
  { id: "policies", label: "Payroll & Timekeeping Rules" },
  { id: "payroll", label: "Payroll Calendar" },
  { id: "attendance", label: "Schedules & Shifts" },
  { id: "leave", label: "Leave Types" },
  { id: "holidays", label: "Holidays" },
  { id: "ledgers", label: "Ledger Types" },
  { id: "statutory", label: "Statutory References" },
  { id: "banking", label: "Bank & Payments" },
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
  { key: "code", label: "Policy Code", section: "Group and Version", required: true },
  { key: "name", label: "Policy Name", required: true },
  { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups", required: true },
  { key: "effectiveDate", label: "Effective From", type: "date", required: true },
  { key: "category", label: "Category", helper: "Optional reference for your team." },
  { key: "scheduleType", label: "Schedule Type", section: "Timekeeping", options: ["Fixed", "Flexible", "Weekly group", "Individual"] },
  { key: "timekeepingProcess", label: "Timekeeping Process", options: ["Upload logs", "Summary"], required: true },
  { key: "lateMethod", label: "Late Computation", options: ["Actual minutes", "Rounded", "Grace period"] },
  { key: "graceMinutes", label: "Grace Period (minutes)", type: "number", helper: "Allowed late minutes for this payroll group." },
  { key: "undertimeMethod", label: "Undertime Computation", options: ["Actual minutes", "Rounded"] },
  { key: "applyBreaktime", label: "Apply Breaktime", options: YesNoOptions },
  { key: "minimumHoursBeforeBreak", label: "Minimum Hours Before Break", type: "number" },
  { key: "breakMinutes", label: "Break Duration (minutes)", type: "number" },
  { key: "allowOvertime", label: "Allow Overtime", section: "Overtime and Premiums", options: YesNoOptions },
  { key: "minimumOtMinutes", label: "Minimum OT (minutes)", type: "number" },
  { key: "allowEarlyOt", label: "Allow Early OT", options: YesNoOptions },
  { key: "minimumEarlyOtMinutes", label: "Minimum Early OT (minutes)", type: "number" },
  { key: "fillShiftBeforeEarlyOt", label: "Fill Shift Before Early OT", options: YesNoOptions },
  { key: "allowNightDifferential", label: "Allow Night Differential", options: YesNoOptions },
  { key: "minimumNdMinutes", label: "Minimum ND (minutes)", type: "number" },
  { key: "allowRestDayOt", label: "Allow Rest-day OT", options: YesNoOptions },
  { key: "allowHolidayWork", label: "Allow Holiday Work", options: YesNoOptions },
  { key: "payrollFactor", label: "Payroll Factor / Divisor", section: "Payroll and Leave Policy", type: "number" },
  { key: "sssCutoff", label: "SSS Deduction Cutoff", options: DeductionCutoffOptions },
  { key: "philhealthCutoff", label: "PhilHealth Deduction Cutoff", options: DeductionCutoffOptions },
  { key: "pagibigCutoff", label: "Pag-IBIG Deduction Cutoff", options: DeductionCutoffOptions },
  { key: "taxMethod", label: "Tax Computation", options: ["Annualized", "Per cutoff", "Fixed"] },
  { key: "leaveCreditMinimum", label: "Leave Credit Minimum", type: "number" },
  { key: "leaveCreditMaximum", label: "Leave Credit Maximum", type: "number" },
  { key: "incrementLeaveCredit", label: "Increment Leave Credit", options: YesNoOptions },
  { key: "leaveResetPeriod", label: "Leave Reset Period", options: ["Calendar year", "Anniversary", "No reset"] },
];

export const PayrollListDefinitions: PayrollListDefinition[] = [
  {
    key: "branches",
    title: "Branches",
    description: "Locations where employees work.",
    fields: [
      { key: "name", label: "Branch Name", required: true },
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
      { key: "name", label: "Group Name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  },
  {
    key: "departments",
    title: "Departments",
    description: "Core organizational departments.",
    fields: [
      { key: "name", label: "Department Name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "status", label: "Status", options: ["Active", "Inactive"] },
    ],
  },
  {
    key: "teams",
    title: "Sections and teams",
    description: "Teams grouped under departments.",
    fields: [
      { key: "name", label: "Team Name", required: true },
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
      { key: "jobLevel", label: "Job Level" },
    ],
  },
  {
    key: "costCenters",
    title: "Cost centers",
    description: "Allocate payroll costs by center.",
    fields: [
      { key: "name", label: "Cost Center", required: true },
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
      { key: "parentCode", label: "Parent Code" },
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups" as const },
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  })),
  {
    key: "payrollGroups",
    title: "Payroll groups",
    description: "Group employees by pay frequency.",
    fields: [
      { key: "name", label: "Group Name", required: true },
      { key: "code", label: "Group Code", required: true },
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
      { key: "code", label: "Template Code", required: true },
      { key: "name", label: "Template Name", required: true },
      { key: "frequency", label: "Period Type", options: PayFrequencyOptions, required: true },
      { key: "firstCutoff", label: "First Cutoff (start–end)", required: true },
      { key: "firstPayoutDay", label: "First Payout Day", required: true },
      { key: "secondCutoff", label: "Second Cutoff (start–end)" },
      { key: "secondPayoutDay", label: "Second Payout Day" },
      { key: "effectiveYear", label: "Generation Year", required: true },
    ],
  },
  {
    key: "periods",
    title: "Payroll periods (draft preview)",
    description: "Enter actual period dates for review. Posting and locking are not available in this mock.",
    fields: [
      { key: "code", label: "Period Code", required: true },
      { key: "name", label: "Period Name", required: true },
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups", required: true },
      { key: "dateFrom", label: "Date From", type: "date", required: true },
      { key: "dateTo", label: "Date to", type: "date", required: true },
      { key: "cutoff", label: "Cutoff", options: ["First", "Second", "Special"] },
      { key: "payrollMonth", label: "Payroll Month", type: "month" },
      { key: "payDate", label: "Pay Date", type: "date", required: true },
    ],
  },
  {
    key: "calendars",
    title: "Work calendars",
    description: "Calendar date range and Saturday-off policy only; no dates are generated yet.",
    fields: [
      { key: "name", label: "Calendar Name", required: true },
      { key: "code", label: "Code", required: true },
      { key: "dateFrom", label: "Date From", type: "date", required: true },
      { key: "dateTo", label: "Date to", type: "date", required: true },
      { key: "saturdayOff", label: "Saturday Off", options: YesNoOptions },
    ],
  },
  {
    key: "schedules",
    title: "Work schedules",
    description: "Schedules employees can use for attendance and payroll computation.",
    fields: [
      { key: "name", label: "Schedule Name" },
      { key: "code", label: "Shift Code" },
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups" },
      { key: "start", label: "Start", type: "time" },
      { key: "end", label: "End", type: "time" },
      { key: "regularHours", label: "Regular Hours", type: "number" },
      { key: "break", label: "Break" },
      { key: "morningBreak", label: "Morning Break", type: "time" },
      { key: "nightBreak", label: "Night Break", type: "time" },
      { key: "overnight", label: "Overnight Shift", options: ["No", "Yes"] },
      { key: "status", label: "Status", options: ["Active", "Inactive"] },
    ],
  },
  {
    key: "weeklySchedules",
    title: "Weekly schedule groups",
    description: "Assign shift codes or REST DAY by weekday; employee assignments come later.",
    fields: [
      { key: "name", label: "Schedule Group Name", required: true },
      { key: "code", label: "Group Code", required: true },
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups", required: true },
      ...(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const).map((day) => ({
        key: day.toLowerCase(),
        label: day,
        optionsFrom: "shifts" as const,
        required: true,
      })),
      { key: "expectedHours", label: "Expected Weekly Hours", type: "number" },
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  },
  {
    key: "leaveTypes",
    title: "Leave types",
    description: "Company-approved leave codes; balances and payroll treatment need a later integration.",
    fields: [
      { key: "code", label: "Leave Code", required: true },
      { key: "name", label: "Description", required: true },
      { key: "payTreatment", label: "Pay Treatment", options: ["With pay", "Without pay"], required: true },
      { key: "status", label: "Status", options: ["Active", "Inactive"], required: true },
    ],
  },
  {
    key: "holidays",
    title: "Holiday calendar",
    description: "Dates used by pay-date and attendance rules.",
    fields: [
      { key: "name", label: "Holiday Name", required: true },
      { key: "date", label: "Date", type: "date", required: true },
      { key: "type", label: "Type", options: ["Regular holiday", "Special non-working holiday", "Special working holiday"], required: true },
      { key: "scope", label: "Scope", options: ["All company", "Selected groups", "Local"], required: true },
      { key: "recurring", label: "Repeats Yearly", options: ["No", "Yes"] },
      { key: "province", label: "Province / Locality" },
      { key: "city", label: "City" },
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups" },
    ],
  },
  {
    key: "ledgerTypes",
    title: "Payroll ledger types",
    description: "Draft income, deduction, and adjustment definitions; amounts and statutory treatment are not calculated here.",
    fields: [
      { key: "kind", label: "Ledger Kind", options: ["Income", "Deduction", "Adjustment"], required: true },
      { key: "code", label: "Code", required: true },
      { key: "name", label: "Description", required: true },
      { key: "entryType", label: "Type", options: ["System", "Recurring", "Manual", "Loan", "Adjustment"] },
      {
        key: "calculationMethod",
        label: "Calculation Method",
        options: ["Fixed amount", "Rate × hours", "Rate × days", "Formula", "Balance schedule"],
      },
      { key: "rate", label: "Rate", type: "number" },
      { key: "cutoff", label: "Cutoff", options: ["All", "1st cutoff", "2nd cutoff"] },
      { key: "taxable", label: "Taxable", options: YesNoOptions },
      { key: "includeInSss", label: "Include in SSS", options: YesNoOptions },
      { key: "includeInPhilhealth", label: "Include in PhilHealth", options: YesNoOptions },
      { key: "includeInPagibig", label: "Include in Pag-IBIG", options: YesNoOptions },
      { key: "includeInThirteenthMonth", label: "Include in 13th Month", options: YesNoOptions },
      { key: "accountCode", label: "Accounting Code" },
      { key: "accountTitle", label: "Accounting Title" },
    ],
  },
  {
    key: "statutoryReferences",
    title: "Government table references",
    description: "Metadata only. Official rate rows and workbooks are not loaded in this frontend preview.",
    fields: [
      { key: "institution", label: "Institution", options: ["SSS", "PhilHealth", "Pag-IBIG", "Withholding Tax"], required: true },
      { key: "code", label: "Version / Reference ID", required: true },
      { key: "effectiveDate", label: "Effective From", type: "date", required: true },
      { key: "name", label: "Official Source / Notes" },
    ],
  },
  {
    key: "banks",
    title: "Bank & payments",
    description: "Disbursement accounts for payroll payments. Only the final four account digits are saved in this mock.",
    fields: [
      { key: "bank", label: "Bank", required: true },
      { key: "accountName", label: "Account Name", required: true },
      { key: "accountNumber", label: "Account Number", type: "account", required: true, helper: "Only the final four digits are kept in this mock." },
      { key: "purpose", label: "Purpose" },
    ],
  },
  {
    key: "signatories",
    title: "Authorized signatories",
    description: "People authorized for payroll approvals and government documents.",
    fields: [
      { key: "name", label: "Full Name", required: true },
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
