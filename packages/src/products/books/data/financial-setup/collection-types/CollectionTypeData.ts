import { addImportTemplateSelections, accountTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import {
  CollectionTypeImportDefaultColumnIndexes,
  CollectionTypeImportMaxFileSizeBytes,
  CollectionTypeImportMinFileSizeBytes,
  CollectionTypeImportTemplateHeaders,
  CollectionTypeTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/collection-types/CollectionTypeConstants";
import type {
  CollectionType,
  CollectionTypeImportCellErrors,
  CollectionTypeImportColumnId,
  CollectionTypeImportPreviewRow,
  CollectionTypeType,
} from "@gr8books/frontend/products/books/types/financial-setup/collection-types/CollectionTypeTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { formatFileSize } from "@gr8books/frontend/shared/utils/file.util";
import { getModuleImportOptionValue, isModuleImportOptionValue } from "@gr8books/frontend/shared/utils/module-import.util";
import { getCollectionTypeImportHeaderField } from "@gr8books/frontend/products/books/constants/financial-setup/collection-types/CollectionTypeImportHeaderAliases";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";

export function getCollectionTypeTableMinWidthClassName(visibleColumnCount: number) {
  if (visibleColumnCount >= 7) return "min-w-[104rem]";
  if (visibleColumnCount === 6) return "min-w-[90rem]";
  if (visibleColumnCount === 5) return "min-w-[76rem]";
  return "min-w-[64rem]";
}

export function createBlankCollectionTypeImportRow(rowNumber: number): CollectionTypeImportPreviewRow {
  return {
    cellErrors: {},
    id: `collection-type-import-preview-${rowNumber}-${Date.now()}`,
    rowErrors: [],
    rowNumber,
    collectionType: {
      collectionTypeName: "",
      accountCode: "",
      accountTitle: "",
      description: "",
      expenseParentCoaId: "",
      accountSetupMode: "Auto",
      revenueCoaId: "",
      status: "Active",
      type: "COLLECTION",
    },
  };
}

export function getNextCollectionTypeImportRowNumber(rows: CollectionTypeImportPreviewRow[]) {
  return Math.max(0, ...rows.map((row) => row.rowNumber)) + 1;
}

export function renumberCollectionTypeImportRows(rows: CollectionTypeImportPreviewRow[]) {
  return rows.map((row, index) => ({ ...row, rowNumber: index + 1 }));
}

export function normalizeCollectionTypeName(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function normalizeImportedCollectionTypeCellValue(field: CollectionTypeImportColumnId, value: string) {
  if (field === "type") return normalizeImportedCollectionTypeType(value);
  if (field === "status") {
    const normalized = value.trim();
    if (!normalized || /^(active|yes|true|1)$/i.test(normalized)) return "Active";
    if (/^(inactive|no|false|0)$/i.test(normalized)) return "Inactive";
  }
  return value;
}

export async function downloadCollectionTypeImportTemplate(accounts: readonly { accountCode: string; accountTitle: string }[] = []) {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Collection Types");

    worksheet.addRow(CollectionTypeImportTemplateHeaders);
    for (let rowNumber = 2; rowNumber <= 101; rowNumber += 1) {
      worksheet.getCell(`E${rowNumber}`).dataValidation = {
        allowBlank: false,
        formulae: [`"${CollectionTypeTypeOptions.map((option) => option.value).join(",")}"`],
        showErrorMessage: true,
        type: "list",
      };
    }
    worksheet.columns = [{ width: 30 }, { width: 20 }, { width: 36 }, { width: 42 }, { width: 18 }, { width: 15 }];

    addImportTemplateSelections(workbook, worksheet, CollectionTypeImportTemplateHeaders, { "Type": CollectionTypeTypeOptions.map((option) => option.value), "Status": ["Active", "Inactive"], ...accountTemplateSelections(accounts) });
    const buffer = await workbook.xlsx.writeBuffer();

    downloadBlob(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "collection-type-import-template.xlsx",
    );
  } catch {
    downloadBlob(
      new Blob([createImportTemplateCsv(CollectionTypeImportTemplateHeaders)], {
        type: "text/csv;charset=utf-8",
      }),
      "collection-type-import-template.csv",
    );
  }
}

export async function readCollectionTypeImportFileText(file: File) {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith(".xlsx")) {
    return formatImportRowsAsText(await readImportXlsxRows(await file.arrayBuffer()));
  }

  if (fileName.endsWith(".csv") || fileName.endsWith(".tsv") || fileName.endsWith(".txt")) {
    return (await file.text()).trim();
  }

  throw new Error("Please upload an .xlsx, .csv, .tsv, or .txt file.");
}

export function parseCollectionTypeImportText(text: string, startRowNumber = 1): CollectionTypeImportPreviewRow[] {
  const rows = parseImportTabularRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));

  if (rows.length === 0) return [];

  const headerIndexes = getCollectionTypeImportHeaderIndexes(rows[0]);
  const indexes = headerIndexes ?? (rows[0].length <= 3
    ? { collectionTypeName: 0, description: 1, type: 2 }
    : CollectionTypeImportDefaultColumnIndexes);
  const dataRows = headerIndexes ? rows.slice(1) : rows;
  const importBatchId = Date.now();

  return dataRows
    .filter((row) => row.some((cell) => cell.trim() !== ""))
    .map((row, index) => {
      const rowNumber = startRowNumber + index;

      return {
        cellErrors: {},
        id: `collection-type-import-preview-${rowNumber}-${importBatchId}-${index}`,
        rowErrors: [],
        rowNumber,
        collectionType: {
          collectionTypeName: getImportedValue(row, indexes.collectionTypeName),
          accountCode: getImportedValue(row, indexes.accountCode),
          accountTitle: getImportedValue(row, indexes.accountTitle),
          description: getImportedValue(row, indexes.description),
          expenseParentCoaId: "",
          accountSetupMode: "Auto",
          revenueCoaId: "",
          status: normalizeImportedCollectionTypeCellValue("status", getImportedValue(row, indexes.status)) as "Active" | "Inactive",
          type: normalizeImportedCollectionTypeType(getImportedValue(row, indexes.type) || "COLLECTION"),
        },
      };
    });
}

export function validateCollectionTypeImportRows(rows: CollectionTypeImportPreviewRow[], existingCollectionTypes: CollectionType[], accounts: ModuleChartAccount[] = [], accountsReady = true) {
  const existingNames = new Map(
    existingCollectionTypes.map((account) => [normalizeCollectionTypeName(account.collectionTypeName), account.collectionTypeName]),
  );
  const importedNameCounts = new Map<string, number>();

  rows.forEach((row) => {
    const normalizedName = normalizeCollectionTypeName(row.collectionType.collectionTypeName);

    if (normalizedName) {
      importedNameCounts.set(normalizedName, (importedNameCounts.get(normalizedName) ?? 0) + 1);
    }
  });

  return rows.map((row) => {
    const cellErrors: CollectionTypeImportCellErrors = {};
    const normalizedName = normalizeCollectionTypeName(row.collectionType.collectionTypeName);
    const typeOptions = CollectionTypeTypeOptions.map((option) => option.value);

    if (!row.collectionType.collectionTypeName.trim()) {
      cellErrors.collectionTypeName = ["Collection type name is required."];
    }
    if (row.collectionType.collectionTypeName.trim().length > 250) cellErrors.collectionTypeName = [...(cellErrors.collectionTypeName ?? []), "Collection type name must be 250 characters or fewer."];
    if (row.collectionType.description.trim().length > 500) cellErrors.description = ["Description must be 500 characters or fewer."];
    const values = { ...row.collectionType };
    if (values.status !== "Active" && values.status !== "Inactive") cellErrors.status = ["Choose Active or Inactive status."];
    if (values.type === "COLLECTION") {
      const code = values.accountCode.trim().toLowerCase();
      const title = values.accountTitle.trim().toLowerCase();
      const byCode = code ? accounts.find((account) => account.accountNumber.trim().toLowerCase() === code) : undefined;
      const titleMatches = title ? accounts.filter((account) => account.accountName.trim().toLowerCase() === title) : [];
      const byTitle = byCode && titleMatches.some((account) => account.id === byCode.id) ? byCode : titleMatches[0];
      if (accountsReady) {
        if (!code && !title) {
          cellErrors.accountCode = ["Select an account from the maintained Chart of Accounts."];
          cellErrors.accountTitle = ["Enter an Account Code or Account Title."];
        } else {
          if (code && !byCode) cellErrors.accountCode = ["Account Code was not found in the maintained Chart of Accounts."];
          if (title && !byTitle) cellErrors.accountTitle = ["Account Title was not found in the maintained Chart of Accounts."];
          if (!code && titleMatches.length > 1) cellErrors.accountTitle = ["Multiple accounts have this title. Enter Account Code to choose one."];
          if (byCode && byTitle && byCode.id !== byTitle.id) {
            cellErrors.accountCode = ["Account Code and Account Title refer to different accounts."];
            cellErrors.accountTitle = ["Account Code and Account Title refer to different accounts."];
          }
          const account = byCode ?? byTitle;
          if (account && !cellErrors.accountCode && !cellErrors.accountTitle) {
            values.accountCode = account.accountNumber;
            values.accountTitle = account.accountName;
            values.accountSetupMode = "Existing";
            values.revenueCoaId = account.id;
          }
        }
      } else cellErrors.accountTitle = ["Account suggestions are loading or unavailable."];
    } else if (values.type === "EXPENSE") {
      values.accountSetupMode = "Auto";
      values.revenueCoaId = "";
      if (values.accountCode.trim()) cellErrors.accountCode = ["Expense accounts are generated; leave Account Code blank."];
      if (values.accountTitle.trim()) cellErrors.accountTitle = ["Expense accounts are generated; leave Account Title blank."];
    }

    const existingName = existingNames.get(normalizedName);

    if (existingName) {
      cellErrors.collectionTypeName = [...(cellErrors.collectionTypeName ?? []), `Collection type already exists: ${existingName}.`];
    }

    if (normalizedName && (importedNameCounts.get(normalizedName) ?? 0) > 1) {
      cellErrors.collectionTypeName = [...(cellErrors.collectionTypeName ?? []), "Duplicate name in import."];
    }

    if (!isModuleImportOptionValue(row.collectionType.type, typeOptions)) {
      cellErrors.type = ["Choose a valid type."];
    }

    return { ...row, collectionType: values, cellErrors };
  });
}

export function CollectionTypeImportRowHasErrors(row: CollectionTypeImportPreviewRow) {
  return row.rowErrors.length > 0 || Object.values(row.cellErrors).some((errors) => Boolean(errors?.length));
}

export function validateCollectionTypeImportFileSize(file: File) {
  if (file.size < CollectionTypeImportMinFileSizeBytes) {
    return `Upload a file larger than ${formatFileSize(CollectionTypeImportMinFileSizeBytes)}.`;
  }

  if (file.size > CollectionTypeImportMaxFileSizeBytes) {
    return `Upload a file up to ${formatFileSize(CollectionTypeImportMaxFileSizeBytes)}.`;
  }

  return null;
}

export function isCollectionTypeImportGridPasteTarget(target: EventTarget | null) {
  return !(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement);
}

export function parseImportTabularRows(text: string) {
  const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  return normalizedText.includes("\t")
    ? normalizedText.split("\n").map((line) => line.split("\t").map((cell) => cell.trim()))
    : parseImportCsvRows(normalizedText);
}

export function waitForNextCollectionTypeImportBatch() {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, 75);
  });
}

function normalizeImportedCollectionTypeType(value: string): CollectionTypeType {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const typeOptions = CollectionTypeTypeOptions.map((option) => option.value);

  if (["collection", "collections", "collectiontype"].includes(normalized)) return "COLLECTION";
  return (getModuleImportOptionValue(value, typeOptions) ?? value) as CollectionTypeType;
}

function getCollectionTypeImportHeaderIndexes(row: string[]) {
  const indexes: Partial<Record<CollectionTypeImportColumnId, number>> = {};

  row.forEach((cell, index) => {
    const key = getCollectionTypeImportHeaderField(cell);

    if (key) indexes[key] = index;
  });

  return Object.keys(indexes).length > 0 ? indexes : null;
}

function parseImportCsvRows(text: string) {
  const rows: string[][] = [];
  let cell = "";
  let row: string[] = [];
  let isQuoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const nextChar = text[index + 1];

    if (char === '"' && isQuoted && nextChar === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      isQuoted = !isQuoted;
      continue;
    }

    if (char === "," && !isQuoted) {
      row.push(cell.trim());
      cell = "";
      continue;
    }

    if (char === "\n" && !isQuoted) {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell.trim());
  rows.push(row);

  return rows;
}

async function readImportXlsxRows(buffer: ArrayBuffer) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();

  await workbook.xlsx.load(buffer);

  const worksheet = workbook.worksheets[0];

  if (!worksheet) throw new Error("No worksheet was found in the Excel file.");

  const rows: string[][] = [];

  worksheet.eachRow({ includeEmpty: false }, (row) => {
    const cells: string[] = [];

    row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
      cells[columnNumber - 1] = formatImportExcelCellValue(cell.value, cell.text);
    });
    rows.push(cells);
  });

  return rows;
}

function formatImportRowsAsText(rows: string[][]) {
  return rows
    .filter((row) => row.some((cell) => String(cell ?? "").trim() !== ""))
    .map((row) =>
      row
        .map((cell) =>
          String(cell ?? "")
            .replace(/\r?\n/g, " ")
            .trim(),
        )
        .join("\t"),
    )
    .join("\n");
}

function formatImportExcelCellValue(value: unknown, displayText?: string) {
  const normalizedDisplayText = String(displayText ?? "")
    .replace(/\r?\n/g, " ")
    .trim();

  if (normalizedDisplayText) return normalizedDisplayText;
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).replace(/\r?\n/g, " ").trim();
}

function createImportTemplateCsv(headers: string[]) {
  return [headers].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
}

function getImportedValue(row: string[], index?: number) {
  return typeof index === "number" ? String(row[index] ?? "").trim() : "";
}

export function getCollectionTypeTypeLabel(type: CollectionTypeType) {
  return CollectionTypeTypeOptions.find((option) => option.value === type)?.label ?? type;
}
