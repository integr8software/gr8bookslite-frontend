import { z } from "zod";
import { PayFrequencyOptions } from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import { generatePayrollCalendar } from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollCalendarData";
import type {
  PayrollSetupListKey,
  PayrollSetupTab,
  PayrollSetupValues,
} from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

const rows = z.array(z.object({ id: z.string() }).catchall(z.string()));

export const PayrollSetupStorageSchema = z.object({
  branches: rows,
  organizationGroups: rows,
  departments: rows,
  teams: rows,
  positions: rows,
  costCenters: rows,
  organizationLevels: rows,
  areas: rows,
  divisions: rows,
  payrollGroups: rows,
  policies: rows,
  periodTemplates: rows,
  periods: rows,
  schedules: rows,
  weeklySchedules: rows,
  leaveTypes: rows,
  holidays: rows,
  ledgerTypes: rows,
});

const requiredCode = z.string().trim().min(1, "Enter a code before saving.");
const requiredName = z.string().trim().min(1, "Enter a name before saving.");
const requiredDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.");
const requiredGroup = z.string().trim().min(1, "Choose a payroll group.");
const requiredShift = z.string().trim().min(1, "Choose a shift or REST DAY.");

const PeriodTemplateSchema = z.object({
  name: requiredName,
  groupCode: requiredGroup,
  firstCutoff: z.string().trim().min(1, "Enter the first cutoff window."),
  firstPayoutDay: z.string().trim().min(1, "Enter the first payout rule."),
});

const LeaveTypeSchema = z.object({
  code: requiredCode,
  name: requiredName,
  payTreatment: z.enum(["With pay", "Without pay"], { error: "Choose how this leave is paid." }),
  status: z.enum(["Active", "Inactive"], { error: "Choose a status." }),
});

const PolicySchema = z
  .object({
    groupCode: requiredGroup,
    effectiveDate: requiredDate,
    timekeepingProcess: z.enum(["Upload logs", "Summary"], { error: "Choose a timekeeping process." }),
  })
  .catchall(z.string())
  .superRefine((policy, context) => {
    const numericFields = [
      "graceMinutes",
      "minimumHoursBeforeBreak",
      "breakMinutes",
      "minimumOtMinutes",
      "minimumEarlyOtMinutes",
      "minimumNdMinutes",
      "payrollFactor",
      "leaveCreditMinimum",
      "leaveCreditMaximum",
    ];
    for (const field of numericFields) {
      if (field === "graceMinutes" && policy.lateMethod !== "Grace period") continue;
      if (["minimumHoursBeforeBreak", "breakMinutes"].includes(field) && policy.applyBreaktime !== "Yes") continue;
      if (["minimumOtMinutes", "minimumEarlyOtMinutes"].includes(field) && policy.allowOvertime !== "Yes") continue;
      if (field === "minimumEarlyOtMinutes" && policy.allowEarlyOt !== "Yes") continue;
      if (field === "minimumNdMinutes" && policy.allowNightDifferential !== "Yes") continue;
      const value = policy[field]?.trim();
      if (value && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        context.addIssue({ code: "custom", path: [field], message: `${field} must be a non-negative number.` });
      }
    }
    if (policy.lateMethod === "Grace period" && (!policy.graceMinutes?.trim() || Number(policy.graceMinutes) <= 0)) {
      context.addIssue({ code: "custom", path: ["graceMinutes"], message: "Enter a grace period greater than zero minutes." });
    }
    if (policy.applyBreaktime === "Yes" && (!policy.breakMinutes?.trim() || Number(policy.breakMinutes) <= 0)) {
      context.addIssue({ code: "custom", path: ["breakMinutes"], message: "Enter a break duration greater than zero minutes." });
    }
    if (policy.leaveCreditMinimum && policy.leaveCreditMaximum && Number(policy.leaveCreditMinimum) > Number(policy.leaveCreditMaximum)) {
      context.addIssue({ code: "custom", path: ["leaveCreditMaximum"], message: "Leave maximum must not be below the minimum." });
    }
  });

const PeriodSchema = z.object({
  name: requiredName,
  groupCode: requiredGroup,
  dateFrom: requiredDate,
  dateTo: requiredDate,
  payDate: requiredDate,
});

const WeeklyScheduleSchema = z.object({
  name: requiredName,
  groupCode: requiredGroup,
  monday: requiredShift,
  tuesday: requiredShift,
  wednesday: requiredShift,
  thursday: requiredShift,
  friday: requiredShift,
  saturday: requiredShift,
  sunday: requiredShift,
});

const LedgerTypeSchema = z.object({
  code: requiredCode,
  name: requiredName,
  kind: z.enum(["Income", "Deduction", "Adjustment"], { error: "Choose a ledger kind." }),
});

const HolidaySchema = z
  .object({
    name: requiredName,
    date: requiredDate,
    type: z.enum(["Regular holiday", "Special non-working holiday", "Special working holiday"], { error: "Choose a holiday type." }),
    scope: z.enum(["All company", "Selected groups", "Local"], { error: "Choose where this holiday applies." }),
  })
  .catchall(z.string())
  .superRefine((holiday, context) => {
    if (holiday.scope === "Local" && !holiday.province?.trim()) {
      context.addIssue({ code: "custom", path: ["province"], message: "Enter the province or locality for this holiday." });
    }
    if (holiday.scope === "Selected groups" && !holiday.groupCode?.trim()) {
      context.addIssue({ code: "custom", path: ["groupCode"], message: "Choose a payroll group for this holiday." });
    }
  });

const NameOnlySchema = z.object({ name: requiredName });
const CodeNameSchema = NameOnlySchema.extend({ code: requiredCode });
const PayrollGroupSchema = CodeNameSchema.extend({
  frequency: z.enum(PayFrequencyOptions, { error: "Choose a pay frequency." }),
});
function uniqueCodes(rows: { code: string }[], context: z.RefinementCtx) {
  const seen = new Set<string>();
  rows.forEach((row, index) => {
    const code = row.code.trim().toLowerCase();
    if (seen.has(code)) {
      context.addIssue({ code: "custom", path: [index, "code"], message: `Duplicate code: ${row.code}` });
    }
    seen.add(code);
  });
}

function uniqueNames(rows: { name: string }[], context: z.RefinementCtx) {
  const seen = new Set<string>();
  rows.forEach((row, index) => {
    const name = row.name.trim().toLowerCase();
    if (seen.has(name)) context.addIssue({ code: "custom", path: [index, "name"], message: `Duplicate name: ${row.name}` });
    seen.add(name);
  });
}

const PayrollSetupPreviewSaveSchema = PayrollSetupStorageSchema.extend({
  policies: z.array(PolicySchema),
  periodTemplates: z.array(PeriodTemplateSchema),
  periods: z.array(PeriodSchema),
  weeklySchedules: z.array(WeeklyScheduleSchema).superRefine(uniqueNames),
  leaveTypes: z.array(LeaveTypeSchema).superRefine(uniqueCodes),
  holidays: z.array(HolidaySchema),
  ledgerTypes: z.array(LedgerTypeSchema).superRefine(uniqueCodes),
}).superRefine((values, context) => {
  const groupCodes = new Set(values.payrollGroups.map((group) => group.code?.trim().toLowerCase()).filter(Boolean));
  const shiftCodes = new Set(values.schedules.map((shift) => shift.code?.trim().toLowerCase()).filter(Boolean));

  for (const key of ["policies", "periods", "weeklySchedules"] as const) {
    values[key].forEach((row, index) => {
      if (!groupCodes.has(row.groupCode.trim().toLowerCase())) {
        context.addIssue({ code: "custom", path: [key, index, "groupCode"], message: "Choose an existing payroll group." });
      }
    });
  }

  values.periodTemplates.forEach((template, index) => {
    if (!groupCodes.has(template.groupCode.trim().toLowerCase())) {
      context.addIssue({ code: "custom", path: ["periodTemplates", index, "groupCode"], message: "Choose an existing payroll group." });
    }
    if (
      values.periodTemplates
        .slice(0, index)
        .some((other) => other.groupCode.trim().toLowerCase() === template.groupCode.trim().toLowerCase())
    ) {
      context.addIssue({
        code: "custom",
        path: ["periodTemplates", index, "groupCode"],
        message: "This payroll group already has a cutoff schedule.",
      });
    }
    const group = values.payrollGroups.find((row) => row.code?.trim().toLowerCase() === template.groupCode.trim().toLowerCase());
    if (group?.frequency && template.firstCutoff && template.firstPayoutDay) {
      const preview = generatePayrollCalendar({ ...template, frequency: group.frequency }, new Date().getFullYear());
      if (preview.error) {
        context.addIssue({ code: "custom", path: ["periodTemplates", index, "firstCutoff"], message: preview.error });
      }
    }
  });

  values.weeklySchedules.forEach((row, index) => {
    for (const day of ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const) {
      const shift = row[day].trim();
      if (shift !== "REST DAY" && !shiftCodes.has(shift.toLowerCase())) {
        context.addIssue({
          code: "custom",
          path: ["weeklySchedules", index, day],
          message: `Choose an existing shift or REST DAY for ${day}.`,
        });
      }
    }
  });

  values.holidays.forEach((holiday, index) => {
    if (holiday.scope === "Selected groups" && !groupCodes.has(holiday.groupCode?.trim().toLowerCase())) {
      context.addIssue({ code: "custom", path: ["holidays", index, "groupCode"], message: "Choose an existing payroll group." });
    }
  });

  values.periods.forEach((period, index) => {
    if (period.dateTo < period.dateFrom) {
      context.addIssue({ code: "custom", path: ["periods", index, "dateTo"], message: "Period end must be on or after its start." });
    }
    if (period.payDate < period.dateTo) {
      context.addIssue({ code: "custom", path: ["periods", index, "payDate"], message: "Pay date must be on or after the period end." });
    }
    values.periods.slice(0, index).forEach((other) => {
      if (
        other.groupCode.toLowerCase() === period.groupCode.toLowerCase() &&
        other.dateFrom <= period.dateTo &&
        period.dateFrom <= other.dateTo
      ) {
        context.addIssue({
          code: "custom",
          path: ["periods", index, "dateFrom"],
          message: `Overlapping period for group ${period.groupCode}.`,
        });
      }
    });
  });

  values.policies.forEach((policy, index) => {
    if (
      values.policies
        .slice(0, index)
        .some((other) => other.groupCode.toLowerCase() === policy.groupCode.toLowerCase() && other.effectiveDate === policy.effectiveDate)
    ) {
      context.addIssue({
        code: "custom",
        path: ["policies", index, "effectiveDate"],
        message: "A policy already exists for this group and effective date.",
      });
    }
  });

  values.schedules.forEach((shift, index) => {
    if (shift.start && shift.end && shift.end <= shift.start && shift.overnight !== "Yes") {
      context.addIssue({
        code: "custom",
        path: ["schedules", index, "overnight"],
        message: "Mark a shift crossing midnight as overnight.",
      });
    }
  });
});

export type PayrollSetupValidationResult = { message: string; fieldErrors: Record<string, string> };

export function validatePayrollSetupPreview(values: PayrollSetupValues, tab: PayrollSetupTab): PayrollSetupValidationResult | null {
  const scopedValues: PayrollSetupValues = {
    ...values,
    policies: tab === "policies" ? values.policies : [],
    periodTemplates: tab === "payroll" ? values.periodTemplates : [],
    periods: tab === "payroll" ? values.periods : [],
    schedules: tab === "attendance" ? values.schedules : [],
    weeklySchedules: tab === "attendance" ? values.weeklySchedules : [],
    leaveTypes: tab === "leave" ? values.leaveTypes : [],
    holidays: tab === "holidays" ? values.holidays : [],
    ledgerTypes: tab === "ledgers" ? values.ledgerTypes : [],
  };
  const result = PayrollSetupPreviewSaveSchema.safeParse(scopedValues);
  const issues: Array<{ path: PropertyKey[]; message: string }> = result.success
    ? []
    : result.error.issues.map((issue) => ({ path: issue.path, message: issue.message }));

  function validateRows(key: PayrollSetupListKey, schema: z.ZodType, uniqueField: "code" | "name" = "code") {
    const seenValues = new Set<string>();
    values[key].forEach((row, index) => {
      const parsed = schema.safeParse(row);
      if (!parsed.success) {
        for (const error of parsed.error.issues) {
          issues.push({ path: [key, index, ...error.path], message: error.message });
        }
      }
      const uniqueValue = row[uniqueField]?.trim().toLowerCase();
      if (uniqueValue && seenValues.has(uniqueValue)) {
        issues.push({
          path: [key, index, uniqueField],
          message: `${uniqueField === "name" ? "Name" : "Code"} ${row[uniqueField]} is already used in this section.`,
        });
      }
      if (uniqueValue) seenValues.add(uniqueValue);
    });
  }

  if (tab === "organization") {
    for (const key of ["branches", "organizationGroups", "departments", "positions", "organizationLevels"] as const) {
      validateRows(key, NameOnlySchema, "name");
    }
    validateRows("costCenters", CodeNameSchema);
    validateRows("payrollGroups", PayrollGroupSchema);
  }
  if (issues.length === 0) return null;

  const issue = issues[0];
  const sectionNames: Record<string, string> = {
    branches: "Branch",
    organizationGroups: "Organization group",
    departments: "Department",
    teams: "Team",
    positions: "Position",
    costCenters: "Cost center",
    organizationLevels: "Organization level",
    areas: "Area",
    divisions: "Division",
    payrollGroups: "Payroll group",
    policies: "Payroll/timekeeping policy",
    periodTemplates: "Payroll cutoff",
    periods: "Payroll period",
    schedules: "Work shift",
    weeklySchedules: "Weekly schedule",
    leaveTypes: "Leave type",
    holidays: "Holiday",
    ledgerTypes: "Ledger type",
  };
  const section = sectionNames[String(issue.path[0])] ?? "Payroll setup";
  const entry = typeof issue.path[1] === "number" ? ` entry ${issue.path[1] + 1}` : "";
  const fieldErrors: Record<string, string> = {};
  for (const error of issues) {
    const listKey = String(error.path[0]) as PayrollSetupListKey;
    const rowIndex = error.path[1];
    const field = error.path[2];
    if (typeof rowIndex !== "number" || typeof field !== "string") continue;
    const row = values[listKey]?.[rowIndex];
    if (!row) continue;
    const fieldKey = `${listKey}.${row.id}.${field}`;
    fieldErrors[fieldKey] ??= error.message;
  }
  return { message: `${section}${entry}: ${issue.message}`, fieldErrors };
}
