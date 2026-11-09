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
  branches: [{ id: "branch-main", name: "Main Office", location: "Makati City", status: "Active" }],
  organizationGroups: [{ id: "organization-group-head-office", name: "Head Office", status: "Active" }],
  departments: [
    { id: "department-hr", name: "Human Resources", status: "Active" },
    { id: "department-finance", name: "Finance", status: "Active" },
    { id: "department-operations", name: "Operations", status: "Active" },
  ],
  teams: [],
  positions: [],
  costCenters: [],
  organizationLevels: [],
  areas: [],
  divisions: [],
  payrollGroups: [
    { id: "group-regular", name: "Regular Employees", code: "REG", frequency: "Semi-monthly", status: "Active" },
    { id: "group-management", name: "Management", code: "MGT", frequency: "Monthly", status: "Active" },
  ],
  policies: [],
  periodTemplates: [
    {
      id: "cutoff-regular",
      name: "Regular semi-monthly payroll",
      groupCode: "REG",
      firstCutoff: "1–15",
      firstPayoutDay: "20",
      secondCutoff: "16–end of month",
      secondPayoutDay: "5 next month",
    },
    {
      id: "cutoff-management",
      name: "Management monthly payroll",
      groupCode: "MGT",
      firstCutoff: "1–end of month",
      firstPayoutDay: "5 next month",
      secondCutoff: "",
      secondPayoutDay: "",
    },
  ],
  periods: [],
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
};

const PayrollCalendarMockSeedKey = `${PayrollSetupStorageKey}.calendarSeeded`;

export function getPayrollSetupCompletion(values: PayrollSetupValues) {
  const completed = PayrollSetupProgressKeys.filter((key) => hasMockEntries(values, key)).length;
  return Math.round((completed / PayrollSetupProgressKeys.length) * 100);
}

export function hasMockEntries(values: PayrollSetupValues, key: PayrollSetupListKey) {
  return values[key].some((row) => Boolean(row.name?.trim()));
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
    ...(key === "periods" ? { source: "off-cycle" } : {}),
  };
}

export function isCalendarPayDateAdjustment(row: PayrollSetupRow): boolean {
  return row.source === "calendar-adjustment" || (!row.source && Boolean(row.code?.startsWith("CAL-")));
}

export function getPayrollCutoffDefaultName(group: PayrollSetupRow) {
  const groupCode = group.code?.trim() ?? "";
  return `${group.name?.trim() || groupCode} payroll cutoff`;
}

export function readPayrollSetup(): PayrollSetupValues {
  try {
    const stored = window.localStorage.getItem(PayrollSetupStorageKey);
    if (!stored) return structuredClone(DefaultPayrollSetup);
    const parsed = PayrollSetupStorageSchema.safeParse({ ...DefaultPayrollSetup, ...JSON.parse(stored) });
    if (!parsed.success) return structuredClone(DefaultPayrollSetup);
    const values = withoutLegacyTemplateFields(parsed.data);
    if (!window.localStorage.getItem(PayrollCalendarMockSeedKey)) {
      if (values.periodTemplates.length === 0) {
        const groupCodes = new Set(values.payrollGroups.map((group) => group.code?.trim().toLowerCase()));
        values.periodTemplates = structuredClone(
          DefaultPayrollSetup.periodTemplates.filter((template) => groupCodes.has(template.groupCode.toLowerCase())),
        );
        window.localStorage.setItem(PayrollSetupStorageKey, JSON.stringify(values));
      }
      window.localStorage.setItem(PayrollCalendarMockSeedKey, "1");
    }
    return values;
  } catch {
    return structuredClone(DefaultPayrollSetup);
  }
}

export function savePayrollSetup(values: PayrollSetupValues) {
  try {
    const normalizedValues = withoutLegacyTemplateFields(values);
    window.localStorage.setItem(PayrollSetupStorageKey, JSON.stringify(normalizedValues));
    window.localStorage.setItem(PayrollCalendarMockSeedKey, "1");
    return normalizedValues;
  } catch {
    return null;
  }
}

function withoutLegacyTemplateFields(values: PayrollSetupValues): PayrollSetupValues {
  return {
    ...values,
    periodTemplates: values.periodTemplates.map(({ frequency: _frequency, code: _code, ...template }) => template),
  };
}
