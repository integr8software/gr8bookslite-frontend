import type { PayrollSetupListKey, PayrollSetupTab } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

export const PayrollSetupStorageKey = "mock.companyPayrollSetup";
export const PayFrequencyOptions = ["Monthly", "Semi-monthly", "Bi-weekly", "Weekly"] as const;
export const PayrollDayOptions = Array.from({ length: 31 }, (_, index) => index + 1);
export const CutoffOptions = ["1–15 / 16–end of month", "5–20 / 21–4", "Custom schedule"] as const;

export const PayrollSetupTabs: { id: PayrollSetupTab; label: string }[] = [
  { id: "organization", label: "Organization" },
  { id: "policies", label: "Payroll & Timekeeping Rules" },
  { id: "payroll", label: "Payroll Calendar & Cutoffs" },
  { id: "attendance", label: "Schedules & Shifts" },
  { id: "leave", label: "Leave Types" },
  { id: "holidays", label: "Holidays" },
  { id: "ledgers", label: "Ledger Types" },
];

export type PayrollListField = {
  key: string;
  label: string;
  helper?: string;
  type?: "date" | "month" | "time" | "number";
  options?: readonly string[];
  optionsFrom?: "payrollGroups" | "shifts";
  section?: string;
  required?: boolean;
  readOnly?: boolean;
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
  { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups", required: true },
  { key: "effectiveDate", label: "Effective From", type: "date", required: true },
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
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  },
  {
    key: "departments",
    title: "Departments",
    description: "Core organizational departments.",
    fields: [
      { key: "name", label: "Department Name", required: true },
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
    description: "Organization level names available in employee assignments.",
    fields: [
      { key: "name", label: "Level Name", required: true },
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
      {
        key: "frequency",
        label: "Pay Schedule",
        helper: "How often employees in this group are paid.",
        options: PayFrequencyOptions,
        required: true,
      },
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
    title: "Payroll cutoffs",
    description: "Choose a payroll group first. Its frequency sets the cutoff fields, and a suggested name is filled automatically.",
    fields: [
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups", required: true },
      { key: "name", label: "Payroll Cutoff Name", helper: "Suggested from the payroll group; you can rename it.", required: true },
      {
        key: "firstCutoff",
        label: "First Payroll Cutoff (start–end)",
        required: true,
      },
      {
        key: "firstPayoutDay",
        label: "First Payout Day",
        required: true,
      },
      { key: "secondCutoff", label: "Second Payroll Cutoff (start–end)" },
      { key: "secondPayoutDay", label: "Second Payout Day" },
    ],
  },
  {
    key: "periods",
    title: "Off-cycle payroll drafts",
    description:
      "Create a separate period for a payment outside the regular schedule. It does not change generated periods or calendar pay dates. Posting and locking are unavailable in this mock.",
    fields: [
      { key: "name", label: "Period Name", required: true },
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups", required: true },
      { key: "dateFrom", label: "Date From", type: "date", required: true },
      { key: "dateTo", label: "Date to", type: "date", required: true },
      { key: "payDate", label: "Pay Date", type: "date", required: true },
    ],
  },
  {
    key: "schedules",
    title: "Work schedules",
    description: "Define shift times first. Use their shift codes in Weekly schedule groups below.",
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
    description: "Choose a shift or REST DAY for each weekday, then assign the schedule group in the employee 201 File.",
    fields: [
      { key: "name", label: "Schedule Group Name", required: true },
      { key: "groupCode", label: "Payroll Group", optionsFrom: "payrollGroups", required: true },
      ...(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const).map((day) => ({
        key: day.toLowerCase(),
        label: day,
        optionsFrom: "shifts" as const,
        required: true,
      })),
      { key: "status", label: "Status", options: ActiveStatusOptions },
    ],
  },
  {
    key: "leaveTypes",
    title: "Leave types",
    description: "Define leave codes for employee 201 File leave credits. Balances and payroll treatment are not calculated in this mock.",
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
    description: "Reference dates and scope only. This mock does not automatically adjust attendance or payroll pay dates.",
    fields: [
      { key: "name", label: "Holiday Name", required: true },
      { key: "date", label: "Date", type: "date", required: true },
      {
        key: "type",
        label: "Type",
        options: ["Regular holiday", "Special non-working holiday", "Special working holiday"],
        required: true,
      },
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
    description: "Maintain payroll income, deduction, and adjustment definitions.",
    fields: [
      { key: "kind", label: "Ledger Kind", options: ["Income", "Deduction", "Adjustment"], required: true },
      { key: "code", label: "Code", required: true },
      { key: "name", label: "Description", required: true },
      { key: "entryType", label: "Type", options: ["System", "Recurring", "Manual", "Loan", "Adjustment"] },
      { key: "calculationMethod", label: "Calculation", options: ["Fixed", "Formula", "Balance schedule"] },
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
];

export const PayrollSetupProgressKeys: PayrollSetupListKey[] = [
  "branches",
  "organizationGroups",
  "departments",
  "payrollGroups",
  "policies",
  "periodTemplates",
  "periods",
  "schedules",
  "weeklySchedules",
  "leaveTypes",
  "holidays",
  "ledgerTypes",
];

export const PayrollTabListKeys: Record<PayrollSetupTab, PayrollSetupListKey[]> = {
  organization: ["branches", "organizationGroups", "departments", "positions", "costCenters", "organizationLevels", "payrollGroups"],
  policies: ["policies"],
  payroll: ["periodTemplates", "periods"],
  attendance: ["schedules", "weeklySchedules"],
  leave: ["leaveTypes"],
  holidays: ["holidays"],
  ledgers: ["ledgerTypes"],
};
