import { ItemCategoryAccountFields, LegacySetupStepIds, SetupStepIds } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type {
  AccountingSetupDraft,
  LegacyCategoryEdits,
  SetupBankRow,
  SetupItemCategoryNode,
  SetupRecordItem,
  SetupStepId,
  WorkbookSheet,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

/** Largest draft sent to the server; the backend refuses more than 4 MB. */
const DraftByteLimit = 4 * 1024 * 1024 - 64 * 1024;
const DraftSheetKinds = new Set(["CHART_OF_ACCOUNTS", "BANK_ACCOUNTS", "PARTIES"]);

export const EmptyAccountingSetupDraft: AccountingSetupDraft = {
  path: null,
  stepId: null,
  visitedStepIds: [],
  workbook: null,
  mappings: [],
  chartRows: [],
  chartFailures: [],
  chartSuggestions: [],
  mappingSuggestions: [],
  editedRows: [],
  addedRowNumbers: [],
  groupOptions: null,
  uploadedRecords: [],
  suggestedRecords: null,
  memoSuggestions: null,
  recordOverrides: {},
  importedCounts: { banks: 0, parties: 0 },
  categoryTree: null,
  approvedCategoryKeys: [],
  excludedCategoryKeys: [],
  categoryAccounts: {},
  bankRows: [],
  skipKeys: [],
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
const strings = (value: unknown) => arrayOf<unknown>(value, []).filter((item): item is string => typeof item === "string");

/** The draft's step: a step id, or a step number from a draft saved before 2026-12-15 (old order, see LegacySetupStepIds). */
function toStepId(value: Record<string, unknown>): SetupStepId | null {
  if (typeof value.stepId === "string" && (SetupStepIds as readonly string[]).includes(value.stepId)) return value.stepId as SetupStepId;
  if (typeof value.step === "number" && Number.isInteger(value.step)) return LegacySetupStepIds[value.step] ?? null;
  return null;
}

/** Opened steps; a draft saved before they were kept counts every step up to its own step as opened. */
function toVisitedStepIds(value: Record<string, unknown>): SetupStepId[] {
  if (Array.isArray(value.visitedStepIds)) {
    return value.visitedStepIds.filter((id): id is SetupStepId => typeof id === "string" && (SetupStepIds as readonly string[]).includes(id));
  }
  const step = toStepId(value);
  return step ? SetupStepIds.slice(0, SetupStepIds.indexOf(step) + 1) : [];
}

function toCategoryNodes(value: unknown): SetupItemCategoryNode[] {
  return arrayOf<unknown>(value, [])
    .filter(isObject)
    .filter((node) => typeof node.key === "string" && typeof node.name === "string")
    .map((node) => ({
      key: String(node.key),
      name: String(node.name),
      seedPath: Array.isArray(node.seedPath) && node.seedPath.every((index) => Number.isInteger(index)) ? (node.seedPath as number[]) : undefined,
      basedOn: strings(node.basedOn),
      source: node.source === "standard" || node.source === "suggested" || node.source === "file" ? node.source : "added",
      children: toCategoryNodes(node.children),
    }));
}

/** Picked category accounts by category key; only numeric account ids of the known fields are kept. */
function toCategoryAccounts(value: unknown): AccountingSetupDraft["categoryAccounts"] {
  if (!isObject(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter((entry): entry is [string, Record<string, unknown>] => isObject(entry[1]))
      .map(([key, picks]) => [
        key,
        Object.fromEntries(ItemCategoryAccountFields.filter((field) => typeof picks[field] === "string" && /^\d+$/.test(picks[field] as string)).map((field) => [field, picks[field] as string])),
      ]),
  );
}

/** Item category edits of a draft saved before the tree (2026-12-15), or undefined when it has none. */
function toLegacyCategories(value: Record<string, unknown>): LegacyCategoryEdits | undefined {
  const edits: LegacyCategoryEdits = { renames: {}, excluded: [], added: [] };
  const overrides = isObject(value.recordOverrides) ? value.recordOverrides : {};
  for (const [key, override] of Object.entries(overrides)) {
    const index = Number(/^std:ITEM_CATEGORIES:(\d+)$/.exec(key)?.[1]);
    if (!Number.isInteger(index) || !isObject(override)) continue;
    if (typeof override.name === "string" && override.name.trim()) edits.renames[index] = override.name;
    if (override.selected === false) edits.excluded.push(index);
  }
  for (const item of arrayOf<unknown>(value.uploadedRecords, [])) {
    if (isObject(item) && item.kind === "itemCategories" && typeof item.name === "string" && item.name.trim() && item.selected !== false) edits.added.push(item.name);
  }
  return Object.keys(edits.renames).length > 0 || edits.excluded.length > 0 || edits.added.length > 0 ? edits : undefined;
}

/** Reads a stored draft; any field with the wrong shape falls back to its empty value, so a bad draft never breaks the page. */
export function fromAccountingSetupDraft(value: unknown): AccountingSetupDraft | null {
  if (!isObject(value)) return null;
  const empty = EmptyAccountingSetupDraft;
  const workbook = isObject(value.workbook) && typeof value.workbook.fileName === "string" ? value.workbook : null;
  const counts = isObject(value.importedCounts) ? value.importedCounts : {};

  return {
    path: value.path === "STANDARD" || value.path === "OWN" ? value.path : null,
    stepId: toStepId(value),
    visitedStepIds: toVisitedStepIds(value),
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
    chartSuggestions: arrayOf(value.chartSuggestions, empty.chartSuggestions),
    mappingSuggestions: arrayOf(value.mappingSuggestions, empty.mappingSuggestions),
    editedRows: arrayOf<number>(value.editedRows, []).filter((row) => typeof row === "number"),
    addedRowNumbers: arrayOf<number>(value.addedRowNumbers, []).filter((row) => typeof row === "number"),
    groupOptions: isObject(value.groupOptions) ? (value.groupOptions as AccountingSetupDraft["groupOptions"]) : null,
    // Rows saved before records had a source came from the user's file or the suggestions. Item categories moved to the tree
    // (decision 2026-12-15): their old flat rows leave this list and come back as legacyCategories, applied once to the tree.
    uploadedRecords: arrayOf<SetupRecordItem & { fromFile?: boolean }>(value.uploadedRecords, empty.uploadedRecords)
      .filter(isObject)
      .filter((item) => item.kind !== "itemCategories")
      .map(({ fromFile, ...item }) => ({ ...item, source: item.source ?? (fromFile ? "file" : "suggested") })),
    suggestedRecords: Array.isArray(value.suggestedRecords) ? arrayOf<SetupRecordItem>(value.suggestedRecords, []).filter(isObject) : null,
    // An empty list (AI failed) counts as not asked yet.
    memoSuggestions: Array.isArray(value.memoSuggestions) && value.memoSuggestions.length > 0
      ? arrayOf<NonNullable<AccountingSetupDraft["memoSuggestions"]>[number]>(value.memoSuggestions, []).filter(
          (item) =>
            isObject(item) &&
            typeof item.memoKind === "string" &&
            typeof item.name === "string" &&
            (typeof item.accountId === "string" || (isObject(item.newAccount) && typeof item.newAccount.accountCode === "string")),
        )
      : null,
    recordOverrides: isObject(value.recordOverrides) ? (value.recordOverrides as AccountingSetupDraft["recordOverrides"]) : {},
    importedCounts: {
      banks: typeof counts.banks === "number" ? counts.banks : 0,
      parties: typeof counts.parties === "number" ? counts.parties : 0,
    },
    categoryTree: Array.isArray(value.categoryTree) ? toCategoryNodes(value.categoryTree) : null,
    approvedCategoryKeys: strings(value.approvedCategoryKeys),
    excludedCategoryKeys: strings(value.excludedCategoryKeys),
    categoryAccounts: toCategoryAccounts(value.categoryAccounts),
    // Rows saved before the Account Type and series columns (2026-12-15) start without them.
    bankRows: arrayOf<SetupBankRow>(value.bankRows, [])
      .filter((row) => isObject(row) && typeof row.key === "string")
      .map((row) => ({
        ...row,
        accountType: typeof row.accountType === "string" ? row.accountType : "",
        seriesStart: typeof row.seriesStart === "string" ? row.seriesStart : "",
        seriesEnd: typeof row.seriesEnd === "string" ? row.seriesEnd : "",
        seriesDigits: typeof row.seriesDigits === "string" ? row.seriesDigits : "",
      })),
    skipKeys: strings(value.skipKeys),
    legacyCategories: Array.isArray(value.categoryTree) ? undefined : toLegacyCategories(value),
  };
}
