import {
  PayrollListDefinitions,
  PayrollSetupProgressKeys,
  PayrollSetupStorageKey,
  PayrollTabListKeys,
} from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import type {
  PayrollSetupListKey,
  PayrollSetupRow,
  PayrollSetupTab,
  PayrollSetupValues,
} from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollSetupStorageSchema } from "@gr8books/frontend/products/payroll/validations/payroll-setup/PayrollSetupValidation";

export const DefaultPayrollSetup: PayrollSetupValues = {
  branches: [{ id: "branch-main", name: "Main Office", code: "MAIN", location: "Makati City", status: "Active" }],
  organizationGroups: [{ id: "organization-group-head-office", name: "Head Office", code: "HO", status: "Active" }],
  departments: [
    { id: "department-hr", name: "Human Resources", code: "HR", status: "Active" },
    { id: "department-finance", name: "Finance", code: "FIN", status: "Active" },
    { id: "department-operations", name: "Operations", code: "OPS", status: "Active" },
  ],
  teams: [],
  positions: [],
  costCenters: [],
  organizationLevels: [],
  areas: [],
  divisions: [],
  payrollGroups: [
    { id: "group-regular", name: "Regular Employees", code: "REG", frequency: "Semi-monthly", province: "", city: "", status: "Active" },
    { id: "group-management", name: "Management", code: "MGT", frequency: "Monthly", province: "", city: "", status: "Active" },
  ],
  policies: [],
  periodTemplates: [],
  periods: [],
  calendars: [],
  schedules: [
    {
      id: "schedule-regular",
      name: "Regular 8-hour shift",
      code: "REG-8",
      start: "08:00",
      end: "17:00",
      break: "1 hour",
      overnight: "No",
      status: "Active",
    },
    {
      id: "schedule-flex",
      name: "Flexible shift",
      code: "FLEX",
      start: "09:00",
      end: "18:00",
      break: "1 hour",
      overnight: "No",
      status: "Active",
    },
  ],
  weeklySchedules: [],
  leaveTypes: [],
  holidays: [
    { id: "holiday-new-year", name: "New Year's Day", date: "2026-01-01", type: "Regular holiday", scope: "All company", recurring: "Yes" },
    {
      id: "holiday-independence",
      name: "Independence Day",
      date: "2026-06-12",
      type: "Regular holiday",
      scope: "All company",
      recurring: "Yes",
    },
  ],
  ledgerTypes: [],
  statutoryReferences: [],
  banks: [
    {
      id: "bank-sample",
      bank: "Sample Bank",
      accountName: "Payroll Demo Company",
      accountNumber: "•••• 1234",
      purpose: "Salary disbursement",
    },
  ],
  signatories: [{ id: "signatory-admin", name: "Albenjamin Santos", title: "Company Administrator", authority: "Payroll approval" }],
  payrollFrequency: "Semi-monthly",
  cutoffSchedule: "1–15 / 16–end of month",
  firstPayDate: "",
};

export function getPayrollSetupCompletion(values: PayrollSetupValues) {
  const completed = PayrollSetupProgressKeys.filter((key) => hasMockEntries(values, key)).length;
  return Math.round((completed / PayrollSetupProgressKeys.length) * 100);
}

export function hasMockEntries(values: PayrollSetupValues, key: PayrollSetupListKey) {
  return values[key].some((row) =>
    key === "banks" ? Boolean(row.bank?.trim()) : key === "statutoryReferences" ? Boolean(row.code?.trim()) : Boolean(row.name?.trim()),
  );
}

export function getPayrollSetupTabCoverage(values: PayrollSetupValues): Record<PayrollSetupTab, boolean> {
  return Object.fromEntries(
    Object.entries(PayrollTabListKeys).map(([tab, keys]) => [tab, keys.some((key) => hasMockEntries(values, key))]),
  ) as Record<PayrollSetupTab, boolean>;
}

export function createEmptyPayrollRow(key: PayrollSetupListKey): PayrollSetupRow {
  const definition = PayrollListDefinitions.find((item) => item.key === key);
  return {
    id: `mock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...Object.fromEntries((definition?.fields ?? []).map((field) => [field.key, ""])),
  };
}

export function maskPayrollBankAccount(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits ? `•••• ${digits.slice(-4)}` : "";
}

function sanitizeBankAccounts(values: PayrollSetupValues): PayrollSetupValues {
  return { ...values, banks: values.banks.map((row) => ({ ...row, accountNumber: maskPayrollBankAccount(row.accountNumber ?? "") })) };
}

export function readPayrollSetup(): PayrollSetupValues {
  try {
    const stored = window.localStorage.getItem(PayrollSetupStorageKey);
    if (!stored) return structuredClone(DefaultPayrollSetup);
    const parsed = PayrollSetupStorageSchema.safeParse({ ...DefaultPayrollSetup, ...JSON.parse(stored) });
    return parsed.success ? sanitizeBankAccounts(parsed.data) : structuredClone(DefaultPayrollSetup);
  } catch {
    return structuredClone(DefaultPayrollSetup);
  }
}

export function savePayrollSetup(values: PayrollSetupValues) {
  try {
    const safeValues = sanitizeBankAccounts(values);
    window.localStorage.setItem(PayrollSetupStorageKey, JSON.stringify(safeValues));
    return safeValues;
  } catch {
    return null;
  }
}
