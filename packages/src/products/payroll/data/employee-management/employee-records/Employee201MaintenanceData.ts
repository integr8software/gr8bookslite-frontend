import { Employee201Sections } from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201FileConstants";
import { Employee201PreviewFiles } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileData";
import type { Employee201File, Employee201Record, Employee201SectionId } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";

const StorageKey = "gr8books-payroll-employee-201-preview-v1";

function isRecord(value: unknown): value is Employee201Record {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<Employee201Record>;
  return typeof row.id === "string" && row.values !== null && typeof row.values === "object" &&
    Object.values(row.values).every((field) => typeof field === "string") &&
    (row.effectiveFrom === undefined || typeof row.effectiveFrom === "string") &&
    (row.effectiveTo === undefined || typeof row.effectiveTo === "string");
}

function isFile(value: unknown): value is Employee201File {
  if (!value || typeof value !== "object") return false;
  const file = value as Partial<Employee201File>;
  if (typeof file.id !== "string" || !isRecord(file.master) || !file.records || typeof file.records !== "object") return false;
  return Employee201Sections.every((section) => Array.isArray(file.records?.[section.id]) && file.records[section.id].every(isRecord)) &&
    Array.isArray(file.notApplicable) && file.notApplicable.every((section) => typeof section === "string");
}

function readOverrides(): Employee201File[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(StorageKey) || "[]") as unknown;
    return Array.isArray(saved) ? saved.filter(isFile).slice(0, 100) : [];
  } catch {
    return [];
  }
}

export function readEmployee201Files(): Employee201File[] {
  const changes = readOverrides();
  const byId = new Map(changes.map((file) => [file.id, file]));
  return [
    ...Employee201PreviewFiles.map((file) => byId.get(file.id) ?? file),
    ...changes.filter((file) => !Employee201PreviewFiles.some((preview) => preview.id === file.id)),
  ];
}

export function saveEmployee201File(file: Employee201File): void {
  const overrides = [...readOverrides().filter((item) => item.id !== file.id), file];
  window.sessionStorage.setItem(StorageKey, JSON.stringify(overrides));
}

export function createEmployee201File(): Employee201File {
  const records = {} as Record<Employee201SectionId, Employee201Record[]>;
  for (const section of Employee201Sections) records[section.id] = [];
  return {
    id: `mock-${crypto.randomUUID()}`,
    master: { id: `master-${crypto.randomUUID()}`, values: {} },
    records,
    notApplicable: [],
  };
}
