export type PayrollSetupTab =
  "organization" | "policies" | "payroll" | "attendance" | "leave" | "holidays" | "ledgers" | "statutory" | "banking" | "signatories";
export type PayrollSetupListKey =
  | "branches"
  | "organizationGroups"
  | "departments"
  | "teams"
  | "positions"
  | "costCenters"
  | "organizationLevels"
  | "areas"
  | "divisions"
  | "payrollGroups"
  | "policies"
  | "periodTemplates"
  | "periods"
  | "calendars"
  | "schedules"
  | "weeklySchedules"
  | "leaveTypes"
  | "holidays"
  | "ledgerTypes"
  | "statutoryReferences"
  | "banks"
  | "signatories";
export type PayrollSetupRow = { id: string; [field: string]: string };

export type PayrollSetupValues = Record<PayrollSetupListKey, PayrollSetupRow[]> & {
  payrollFrequency: string;
  cutoffSchedule: string;
  firstPayDate: string;
};
