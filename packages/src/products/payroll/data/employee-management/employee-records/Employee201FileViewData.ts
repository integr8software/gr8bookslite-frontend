import type {
  Employee201Record,
  Employee201SectionId,
} from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";

export const Employee201VersionedSections: ReadonlySet<Employee201SectionId> = new Set([
  "assignments",
  "compensation",
  "payments",
  "schedules",
  "rfidMappings",
]);

export const Employee201HistoryOnlySections: ReadonlySet<Employee201SectionId> = new Set([
  ...Employee201VersionedSections,
  "ledgers",
  "leaveCredits",
  "lifecycle",
  "audit",
]);

export function isEmployee201RecordEffective(record: Employee201Record, asOfDate: string): boolean {
  return (!record.effectiveFrom || record.effectiveFrom <= asOfDate) && (!record.effectiveTo || record.effectiveTo >= asOfDate);
}

export function getEffectiveEmployee201Record(records: Employee201Record[], asOfDate: string): Employee201Record | undefined {
  return records
    .filter((record) => isEmployee201RecordEffective(record, asOfDate))
    .sort((left, right) => (right.effectiveFrom ?? "").localeCompare(left.effectiveFrom ?? ""))[0];
}

export function getEmployee201RecordPeriod(record: Employee201Record, asOfDate: string): "current" | "prior" | "future" {
  if (record.effectiveFrom && record.effectiveFrom > asOfDate) return "future";
  if (record.effectiveTo && record.effectiveTo < asOfDate) return "prior";
  return "current";
}
