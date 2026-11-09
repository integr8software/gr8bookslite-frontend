export type PayrollSetupTab = "organization" | "policies" | "payroll" | "attendance" | "leave" | "holidays" | "ledgers";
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
  | "schedules"
  | "weeklySchedules"
  | "leaveTypes"
  | "holidays"
  | "ledgerTypes";
export type PayrollSetupRow = { id: string; [field: string]: string };

export type PayrollSetupValues = Record<PayrollSetupListKey, PayrollSetupRow[]>;
