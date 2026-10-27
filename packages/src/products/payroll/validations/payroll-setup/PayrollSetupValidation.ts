import { z } from "zod";
import { PayFrequencyOptions } from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import type { PayrollSetupValues } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

const rows = z.array(z.object({ id: z.string() }).catchall(z.string()));

export const PayrollSetupStorageSchema = z.object({
  branches: rows,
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
  calendars: rows,
  schedules: rows,
  weeklySchedules: rows,
  leaveTypes: rows,
  holidays: rows,
  ledgerTypes: rows,
  statutoryReferences: rows,
  banks: rows,
  signatories: rows,
  payrollFrequency: z.enum(PayFrequencyOptions),
  cutoffSchedule: z.string(),
  firstPayDate: z.string(),
});

const requiredCode = z.string().trim().min(1, "Enter a code before saving.");
const requiredName = z.string().trim().min(1, "Enter a name before saving.");
const requiredDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.");

const PeriodTemplateSchema = z.object({
  code: requiredCode,
  name: requiredName,
  frequency: z.enum(PayFrequencyOptions),
  firstCutoff: z.string().trim().min(1, "Enter the first cutoff window."),
  firstPayoutDay: z.string().trim().min(1, "Enter the first payout rule."),
  effectiveYear: z.string().regex(/^\d{4}$/, "Enter a four-digit generation year."),
});

const LeaveTypeSchema = z.object({
  code: requiredCode,
  name: requiredName,
  payTreatment: z.enum(["With pay", "Without pay"]),
  status: z.enum(["Active", "Inactive"]),
});

const PolicySchema = z
  .object({
    code: requiredCode,
    name: requiredName,
    groupCode: requiredCode,
    effectiveDate: requiredDate,
    timekeepingProcess: z.enum(["Upload logs", "Summary"]),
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
      const value = policy[field]?.trim();
      if (value && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        context.addIssue({ code: "custom", path: [field], message: `${field} must be a non-negative number.` });
      }
    }
    if (policy.leaveCreditMinimum && policy.leaveCreditMaximum && Number(policy.leaveCreditMinimum) > Number(policy.leaveCreditMaximum)) {
      context.addIssue({ code: "custom", path: ["leaveCreditMaximum"], message: "Leave maximum must not be below the minimum." });
    }
  });

const PeriodSchema = z.object({
  code: requiredCode,
  name: requiredName,
  groupCode: requiredCode,
  dateFrom: requiredDate,
  dateTo: requiredDate,
  payDate: requiredDate,
});

const CalendarSchema = z.object({
  code: requiredCode,
  name: requiredName,
  dateFrom: requiredDate,
  dateTo: requiredDate,
});

const WeeklyScheduleSchema = z.object({
  code: requiredCode,
  name: requiredName,
  groupCode: requiredCode,
  monday: requiredCode,
  tuesday: requiredCode,
  wednesday: requiredCode,
  thursday: requiredCode,
  friday: requiredCode,
  saturday: requiredCode,
  sunday: requiredCode,
});

const LedgerTypeSchema = z.object({
  code: requiredCode,
  name: requiredName,
  kind: z.enum(["Income", "Deduction", "Adjustment"]),
});

const StatutoryReferenceSchema = z.object({
  code: requiredCode,
  institution: z.enum(["SSS", "PhilHealth", "Pag-IBIG", "Withholding Tax"]),
  effectiveDate: requiredDate,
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

const PayrollSetupPreviewSaveSchema = PayrollSetupStorageSchema.extend({
  policies: z.array(PolicySchema).superRefine(uniqueCodes),
  periodTemplates: z.array(PeriodTemplateSchema).superRefine(uniqueCodes),
  periods: z.array(PeriodSchema).superRefine(uniqueCodes),
  calendars: z.array(CalendarSchema).superRefine(uniqueCodes),
  weeklySchedules: z.array(WeeklyScheduleSchema).superRefine(uniqueCodes),
  leaveTypes: z.array(LeaveTypeSchema).superRefine(uniqueCodes),
  ledgerTypes: z.array(LedgerTypeSchema).superRefine(uniqueCodes),
  statutoryReferences: z.array(StatutoryReferenceSchema).superRefine(uniqueCodes),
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

  values.periods.forEach((period, index) => {
    if (period.dateTo < period.dateFrom) {
      context.addIssue({ code: "custom", path: ["periods", index, "dateTo"], message: "Period end must be on or after its start." });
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

  values.calendars.forEach((calendar, index) => {
    if (calendar.dateTo < calendar.dateFrom) {
      context.addIssue({ code: "custom", path: ["calendars", index, "dateTo"], message: "Calendar end must be on or after its start." });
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

export function validatePayrollSetupPreview(values: PayrollSetupValues): string | null {
  const result = PayrollSetupPreviewSaveSchema.safeParse(values);
  if (result.success) return null;
  const issue = result.error.issues[0];
  const sectionNames: Record<string, string> = {
    policies: "Payroll/timekeeping policy",
    periodTemplates: "Period template",
    periods: "Payroll period",
    calendars: "Work calendar",
    schedules: "Work shift",
    weeklySchedules: "Weekly schedule",
    leaveTypes: "Leave type",
    ledgerTypes: "Ledger type",
    statutoryReferences: "Government reference",
  };
  const section = sectionNames[String(issue.path[0])] ?? "Payroll setup";
  const entry = typeof issue.path[1] === "number" ? ` entry ${issue.path[1] + 1}` : "";
  return `${section}${entry}: ${issue.message}`;
}
