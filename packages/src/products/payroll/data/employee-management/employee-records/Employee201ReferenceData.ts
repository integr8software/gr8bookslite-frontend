import type { Employee201SectionId } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import type { PayrollSetupRow, PayrollSetupValues } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

export type Employee201ReferenceOption = { value: string; label: string };

function activeRows(rows: PayrollSetupRow[]) {
  return rows.filter((row) => row.status !== "Inactive");
}

function optionsFromRows(rows: PayrollSetupRow[], valueKey: string, labelKey = "name"): Employee201ReferenceOption[] {
  const seen = new Set<string>();
  return activeRows(rows).flatMap((row) => {
    const value = row[valueKey]?.trim();
    if (!value || seen.has(value.toLowerCase())) return [];
    seen.add(value.toLowerCase());
    const name = row[labelKey]?.trim();
    return [{ value, label: name && name !== value ? `${name} (${value})` : value }];
  });
}

export function getEmployee201ReferenceOptions(
  setup: PayrollSetupValues,
  sectionId: Employee201SectionId | "master",
  fieldKey: string,
  values: Record<string, string>,
): Employee201ReferenceOption[] | undefined {
  const key = `${sectionId}.${fieldKey}`;
  switch (key) {
    case "assignments.organizationGroup":
      return optionsFromRows(setup.organizationGroups, "name");
    case "assignments.payrollGroup":
      return optionsFromRows(setup.payrollGroups, "code");
    case "assignments.department":
      return optionsFromRows(setup.departments, "name");
    case "assignments.location":
      return optionsFromRows(setup.branches, "name");
    case "assignments.positionTitle":
      return optionsFromRows(setup.positions, "name");
    case "assignments.positionLevel": {
      const levels = optionsFromRows(setup.organizationLevels, "name");
      const positionLevels = optionsFromRows(setup.positions, "jobLevel", "jobLevel");
      return [...levels, ...positionLevels.filter((option) => !levels.some((level) => level.value === option.value))];
    }
    case "assignments.costCenter":
      return optionsFromRows(setup.costCenters, "code");
    case "schedules.weeklyScheduleGroup":
      return optionsFromRows(setup.weeklySchedules, "name");
    case "leaveCredits.leaveCode":
      return optionsFromRows(setup.leaveTypes, "code");
    case "ledgers.ledgerType":
      return optionsFromRows(setup.ledgerTypes.filter((row) => !values.kind || row.kind === values.kind), "code");
    default:
      return undefined;
  }
}
