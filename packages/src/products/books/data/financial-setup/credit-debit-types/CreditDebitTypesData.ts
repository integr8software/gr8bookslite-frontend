import {
  CreditDebitMemoKindOptions,
  CreditDebitTypesImportFieldOrder,
  CreditDebitTypesImportMaxFileSizeBytes,
  CreditDebitTypesImportMinFileSizeBytes,
  CreditDebitTypesImportTemplateHeaders,
} from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { getCreditDebitTypesImportHeaderField } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesImportHeaderAliases";
import type {
  CreditDebitTypesFormValues,
  CreditDebitTypesImportColumnId,
  CreditDebitTypesImportPreviewRow,
  CreditDebitTypesImportValues,
  CreditDebitTypesRecord,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { formatFileSize } from "@gr8books/frontend/shared/utils/file.util";

export function createCreditDebitTypesFormValues(record?: CreditDebitTypesRecord): CreditDebitTypesFormValues {
  return record
    ? { memoKind: record.memoKind, name: record.name, description: record.description, defaultCoaId: record.defaultCoaId, status: record.status }
    : { memoKind: "Credit", name: "", description: "", defaultCoaId: "", status: "Active" };
}

const BlankImportValues: CreditDebitTypesImportValues = {
  name: "",
  memoKind: "Credit",
  description: "",
  accountCode: "",
  accountTitle: "",
  status: "Active",
  defaultCoaId: "",
};

export function createBlankCreditDebitTypesImportRow(rowNumber: number): CreditDebitTypesImportPreviewRow {
  return {
    cellErrors: {},
    id: `credit-debit-type-import-preview-${rowNumber}-${Date.now()}`,
    rowErrors: [],
    rowNumber,
    values: { ...BlankImportValues },
  };
}

export function getNextCreditDebitTypesImportRowNumber(rows: CreditDebitTypesImportPreviewRow[]) {
  return Math.max(0, ...rows.map((row) => row.rowNumber)) + 1;
}

export function renumberCreditDebitTypesImportRows(rows: CreditDebitTypesImportPreviewRow[]) {
  return rows.map((row, index) => ({ ...row, rowNumber: index + 1 }));
}

/** Key for duplicate checks: names are unique within a memo category, ignoring case and extra spaces. */
export function getCreditDebitTypeNameKey(memoKind: string, name: string) {
  const normalizedName = name.trim().replace(/\s+/g, " ").toLowerCase();
  return normalizedName ? `${memoKind}:${normalizedName}` : "";
}

/** Maps Credit/Debit spellings (CR, credit memo, DM, ...) to the category label; unknown text is kept for review. */
export function normalizeCreditDebitMemoKind(value: string) {
  const normalized = value.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (!normalized) return "Credit";
  if (["credit", "cr", "creditmemo", "cm"].includes(normalized)) return "Credit";
  if (["debit", "dr", "debitmemo", "dm"].includes(normalized)) return "Debit";
  return value.trim();
}

export function normalizeImportedCreditDebitTypesCellValue(field: CreditDebitTypesImportColumnId, value: string) {
  if (field === "memoKind") return normalizeCreditDebitMemoKind(value);
  if (field === "status") {
    const normalized = value.trim();
    if (!normalized || /^(active|yes|true|1)$/i.test(normalized)) return "Active";
    if (/^(inactive|no|false|0)$/i.test(normalized)) return "Inactive";
    return normalized;
  }
  return value;
}

export function creditDebitTypesImportRowHasErrors(row: CreditDebitTypesImportPreviewRow) {
  return row.rowErrors.length > 0 || Object.values(row.cellErrors).some((errors) => Boolean(errors?.length));
}

/** Form values the existing save request expects, from a validated import row. */
export function createCreditDebitTypesFormValuesFromImport(values: CreditDebitTypesImportValues): CreditDebitTypesFormValues {
  return {
    memoKind: values.memoKind === "Debit" ? "Debit" : "Credit",
    name: values.name.trim(),
    description: values.description.trim(),
    defaultCoaId: values.defaultCoaId,
    status: values.status === "Inactive" ? "Inactive" : "Active",
  };
}

export async function downloadCreditDebitTypesImportTemplate() {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Credit and Debit Types");

    worksheet.addRow(CreditDebitTypesImportTemplateHeaders);
    for (let rowNumber = 2; rowNumber <= 101; rowNumber += 1) {
      worksheet.getCell(`B${rowNumber}`).dataValidation = {
        allowBlank: false,
        formulae: [`"${CreditDebitMemoKindOptions.join(",")}"`],
        showErrorMessage: true,
        type: "list",
      };
      worksheet.getCell(`F${rowNumber}`).dataValidation = {
        allowBlank: true,
        formulae: ['"Active,Inactive"'],
        showErrorMessage: true,
        type: "list",
      };
    }
    worksheet.columns = [{ width: 30 }, { width: 18 }, { width: 40 }, { width: 24 }, { width: 36 }, { width: 14 }];

    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      "credit-debit-type-import-template.xlsx",
    );
  } catch {
    const csv = CreditDebitTypesImportTemplateHeaders.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "credit-debit-type-import-template.csv");
  }
}

/** Reads the file the header-mapping step produces (CSV in template order), or a plain CSV/TSV/TXT file. */
export async function readCreditDebitTypesImportFileText(file: File) {
  const fileName = file.name.toLowerCase();
  if (file.type === "text/csv" || /\.(csv|tsv|txt)$/.test(fileName)) return (await file.text()).trim();
  throw new Error("Please upload an .xlsx, .csv, .tsv, or .txt file.");
}

export function validateCreditDebitTypesImportFileSize(file: File) {
  if (file.size < CreditDebitTypesImportMinFileSizeBytes) return `Upload a file larger than ${formatFileSize(CreditDebitTypesImportMinFileSizeBytes)}.`;
  if (file.size > CreditDebitTypesImportMaxFileSizeBytes) return `Upload a file up to ${formatFileSize(CreditDebitTypesImportMaxFileSizeBytes)}.`;
  return null;
}

export function parseCreditDebitTypesImportText(text: string, startRowNumber = 1): CreditDebitTypesImportPreviewRow[] {
  const rows = parseCreditDebitTypesTabularRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));
  if (rows.length === 0) return [];

  const headerIndexes = getHeaderIndexes(rows[0]);
  const indexes = headerIndexes ?? Object.fromEntries(CreditDebitTypesImportFieldOrder.map((field, index) => [field, index]));
  const dataRows = headerIndexes ? rows.slice(1) : rows;
  const importBatchId = Date.now();
  const cell = (row: string[], field: CreditDebitTypesImportColumnId) => {
    const index = indexes[field];
    return typeof index === "number" ? String(row[index] ?? "").trim() : "";
  };

  return dataRows.map((row, index) => {
    const rowNumber = startRowNumber + index;
    return {
      cellErrors: {},
      id: `credit-debit-type-import-preview-${rowNumber}-${importBatchId}-${index}`,
      rowErrors: [],
      rowNumber,
      values: {
        name: cell(row, "name"),
        memoKind: normalizeCreditDebitMemoKind(cell(row, "memoKind")),
        description: cell(row, "description"),
        accountCode: cell(row, "accountCode"),
        accountTitle: cell(row, "accountTitle"),
        status: normalizeImportedCreditDebitTypesCellValue("status", cell(row, "status")),
        defaultCoaId: "",
      },
    };
  });
}

/** Splits pasted or uploaded text into cells: tab-separated when it has tabs, otherwise CSV with quotes. */
export function parseCreditDebitTypesTabularRows(text: string) {
  const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (normalizedText.includes("\t")) return normalizedText.split("\n").map((line) => line.split("\t").map((cell) => cell.trim()));

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let isQuoted = false;
  for (let index = 0; index < normalizedText.length; index += 1) {
    const char = normalizedText[index];
    if (char === '"' && isQuoted && normalizedText[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      isQuoted = !isQuoted;
    } else if (char === "," && !isQuoted) {
      row.push(cell.trim());
      cell = "";
    } else if (char === "\n" && !isQuoted) {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell.trim());
  rows.push(row);
  return rows;
}

export function isCreditDebitTypesImportGridPasteTarget(target: EventTarget | null) {
  return !(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement);
}

export function waitForNextCreditDebitTypesImportBatch() {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, 75);
  });
}

function getHeaderIndexes(row: string[]) {
  const indexes: Partial<Record<CreditDebitTypesImportColumnId, number>> = {};
  row.forEach((cell, index) => {
    const field = getCreditDebitTypesImportHeaderField(cell);
    if (field) indexes[field] = index;
  });
  return Object.keys(indexes).length > 0 ? indexes : null;
}
