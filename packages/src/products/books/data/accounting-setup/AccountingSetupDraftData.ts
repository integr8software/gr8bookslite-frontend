import type { AccountingSetupDraft, WorkbookSheet } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

/** Largest draft sent to the server; the backend refuses more than 4 MB. */
const DraftByteLimit = 4 * 1024 * 1024 - 64 * 1024;
const DraftSheetKinds = new Set(["CHART_OF_ACCOUNTS", "BANK_ACCOUNTS", "PARTIES"]);

export const EmptyAccountingSetupDraft: AccountingSetupDraft = {
  path: null,
  step: null,
  workbook: null,
  mappings: [],
  chartRows: [],
  chartFailures: [],
  editedRows: [],
  addedRowNumbers: [],
  groupOptions: null,
  uploadedRecords: [],
  recordOverrides: {},
  importedCounts: { banks: 0, parties: 0 },
  excludedGroups: [],
  excludedRecords: {},
};

/**
 * Builds the draft from the wizard's state. Keeps only the workbook sheets mapped to the chart, bank accounts or parties.
 * When the draft would be too large, it drops those sheets and keeps the chart preview rows.
 */
export function toAccountingSetupDraft(draft: AccountingSetupDraft): AccountingSetupDraft {
  const mappedSheets = new Set(draft.mappings.filter((mapping) => DraftSheetKinds.has(mapping.kind)).map((mapping) => mapping.name));
  const withSheets: AccountingSetupDraft = draft.workbook
    ? { ...draft, workbook: { ...draft.workbook, sheets: draft.workbook.sheets?.filter((sheet) => mappedSheets.has(sheet.name)) ?? null } }
    : draft;
  if (!withSheets.workbook?.sheets || new Blob([JSON.stringify(withSheets)]).size <= DraftByteLimit) return withSheets;
  return { ...withSheets, workbook: { ...withSheets.workbook, sheets: null } };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const arrayOf = <T>(value: unknown, fallback: T[]): T[] => (Array.isArray(value) ? (value as T[]) : fallback);

/** Reads a stored draft; any field with the wrong shape falls back to its empty value, so a bad draft never breaks the page. */
export function fromAccountingSetupDraft(value: unknown): AccountingSetupDraft | null {
  if (!isObject(value)) return null;
  const empty = EmptyAccountingSetupDraft;
  const workbook = isObject(value.workbook) && typeof value.workbook.fileName === "string" ? value.workbook : null;
  const counts = isObject(value.importedCounts) ? value.importedCounts : {};

  return {
    path: value.path === "STANDARD" || value.path === "OWN" ? value.path : null,
    step: typeof value.step === "number" && Number.isInteger(value.step) && value.step >= 0 ? value.step : null,
    workbook: workbook
      ? {
          fileName: String(workbook.fileName),
          source: workbook.source === "AI" ? "AI" : "HEADERS",
          sheets: Array.isArray(workbook.sheets) ? (workbook.sheets as WorkbookSheet[]) : null,
        }
      : null,
    mappings: arrayOf(value.mappings, empty.mappings),
    chartRows: arrayOf(value.chartRows, empty.chartRows),
    chartFailures: arrayOf(value.chartFailures, empty.chartFailures),
    editedRows: arrayOf<number>(value.editedRows, []).filter((row) => typeof row === "number"),
    addedRowNumbers: arrayOf<number>(value.addedRowNumbers, []).filter((row) => typeof row === "number"),
    groupOptions: isObject(value.groupOptions) ? (value.groupOptions as AccountingSetupDraft["groupOptions"]) : null,
    uploadedRecords: arrayOf(value.uploadedRecords, empty.uploadedRecords),
    recordOverrides: isObject(value.recordOverrides) ? (value.recordOverrides as AccountingSetupDraft["recordOverrides"]) : {},
    importedCounts: {
      banks: typeof counts.banks === "number" ? counts.banks : 0,
      parties: typeof counts.parties === "number" ? counts.parties : 0,
    },
    excludedGroups: arrayOf(value.excludedGroups, empty.excludedGroups),
    excludedRecords: isObject(value.excludedRecords) ? (value.excludedRecords as AccountingSetupDraft["excludedRecords"]) : {},
  };
}
