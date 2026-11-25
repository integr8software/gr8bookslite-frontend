import {
  CashAdvanceTypeDueDateBasisOptions,
  CashAdvanceTypeImportDefaultColumnIndexes,
  CashAdvanceTypeImportFieldOrder,
  CashAdvanceTypeImportHeaders,
  CashAdvanceTypeImportStatusLabels,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";
import type {
  CashAdvanceTypeImportColumnId,
  CashAdvanceTypeImportPreviewRow,
  CashAdvanceTypeImportValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import {
  ModuleImportDefaultMaxFileSizeBytes,
  ModuleImportDefaultMinFileSizeBytes,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { formatFileSize } from "@gr8books/frontend/shared/utils/file.util";

const TemplateFileName = "cash-advance-types-import-template";
const TemplateValidationRowCount = 100;

export function createEmptyCashAdvanceTypeImportValues(): CashAdvanceTypeImportValues {
  return {
    advanceAccount: "",
    code: "",
    name: "",
    description: "",
    liquidationTerm: "",
    limit: "",
    dueDateBasis: "",
    defaultPaymentMethod: "",
    status: "ACTIVE",
  };
}

export function createBlankCashAdvanceTypeImportRow(rowNumber: number): CashAdvanceTypeImportPreviewRow {
  return {
    cellErrors: {},
    cellWarnings: {},
    id: `cash-advance-type-import-preview-${rowNumber}-${Date.now()}`,
    rowErrors: [],
    rowNumber,
    values: createEmptyCashAdvanceTypeImportValues(),
  };
}

export function renumberCashAdvanceTypeImportRows(rows: CashAdvanceTypeImportPreviewRow[]) {
  return rows.map((row, index) => ({ ...row, rowNumber: index + 1 }));
}

export function getNextCashAdvanceTypeImportRowNumber(rows: CashAdvanceTypeImportPreviewRow[]) {
  return Math.max(0, ...rows.map((row) => row.rowNumber)) + 1;
}

export function normalizeCashAdvanceTypeImportName(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Drops rows whose name already appears in `baseRows` or earlier in `rows`. */
export function removeDuplicateCashAdvanceTypeImportRows(rows: CashAdvanceTypeImportPreviewRow[], baseRows: CashAdvanceTypeImportPreviewRow[]) {
  const seenNames = new Set(baseRows.map((row) => normalizeCashAdvanceTypeImportName(row.values.name)).filter(Boolean));
  const uniqueRows: CashAdvanceTypeImportPreviewRow[] = [];
  let skippedCount = 0;

  rows.forEach((row) => {
    const normalizedName = normalizeCashAdvanceTypeImportName(row.values.name);
    if (normalizedName && seenNames.has(normalizedName)) {
      skippedCount += 1;
      return;
    }
    if (normalizedName) seenNames.add(normalizedName);
    uniqueRows.push(row);
  });

  return { rows: uniqueRows, skippedCount };
}

/** Maps a typed or pasted Due Date Basis (code or label) to its stored code; unknown text is kept so validation can flag it. */
export function normalizeCashAdvanceTypeImportDueDateBasis(value: string) {
  const normalized = value.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (!normalized || normalized.includes("default")) return "";
  if (["cashrelease", "fundrelease", "afterfundrelease", "release"].includes(normalized)) return "CASH_RELEASE";
  if (["actualarrival", "travelarrival", "aftertravelarrival", "arrival"].includes(normalized)) return "ACTUAL_ARRIVAL";
  return value.trim();
}

export function normalizeCashAdvanceTypeImportStatus(value: string) {
  const normalized = value.trim().toUpperCase();
  if (!normalized) return "ACTIVE";
  if (normalized === "ACTIVE" || normalized === "INACTIVE") return normalized;
  return value.trim();
}

export function normalizeCashAdvanceTypeImportCellValue(field: CashAdvanceTypeImportColumnId, value: string) {
  if (field === "dueDateBasis") return normalizeCashAdvanceTypeImportDueDateBasis(value);
  if (field === "status") return normalizeCashAdvanceTypeImportStatus(value);
  return value;
}

export function formatCashAdvanceTypeImportDueDateBasis(value: string) {
  return CashAdvanceTypeDueDateBasisOptions.find((option) => option.value === value)?.label ?? value;
}

export function formatCashAdvanceTypeImportStatus(value: string) {
  return CashAdvanceTypeImportStatusLabels[value as keyof typeof CashAdvanceTypeImportStatusLabels] ?? value;
}

export function parseCashAdvanceTypeImportTabularRows(text: string) {
  return parseClipboardRows(text);
}

export function parseCashAdvanceTypeImportText(text: string, startRowNumber = 1): CashAdvanceTypeImportPreviewRow[] {
  const rows = parseCashAdvanceTypeImportTabularRows(text);
  if (rows.length === 0) return [];

  const headerIndexes = getCashAdvanceTypeImportHeaderIndexes(rows[0]);
  const indexes = headerIndexes ?? CashAdvanceTypeImportDefaultColumnIndexes;
  const dataRows = headerIndexes ? rows.slice(1) : rows;
  const importBatchId = Date.now();

  return dataRows.map((row, index) => {
    const rowNumber = startRowNumber + index;
    const values = createEmptyCashAdvanceTypeImportValues();

    CashAdvanceTypeImportFieldOrder.forEach((field) => {
      const columnIndex = indexes[field];
      const cell = typeof columnIndex === "number" ? String(row[columnIndex] ?? "").trim() : "";
      values[field] = normalizeCashAdvanceTypeImportCellValue(field, cell);
    });

    return {
      cellErrors: {},
      cellWarnings: {},
      id: `cash-advance-type-import-preview-${rowNumber}-${importBatchId}-${index}`,
      rowErrors: [],
      rowNumber,
      values,
    };
  });
}

function getCashAdvanceTypeImportHeaderIndexes(row: string[]) {
  const indexes: Partial<Record<CashAdvanceTypeImportColumnId, number>> = {};
  row.forEach((cell, index) => {
    const key = normalizeCashAdvanceTypeImportHeader(cell);
    if (key && indexes[key] === undefined) indexes[key] = index;
  });
  return Object.keys(indexes).length >= 2 ? indexes : null;
}

function normalizeCashAdvanceTypeImportHeader(value: string): CashAdvanceTypeImportColumnId | null {
  const normalized = value.toLowerCase().replace(/[^a-z]/g, "");
  if (["code", "typecode", "cashadvancetypecode"].includes(normalized)) return "code";
  if (["name", "typename", "cashadvancetype", "cashadvancetypename"].includes(normalized)) return "name";
  if (normalized === "description") return "description";
  if (["liquidationterm", "term", "liquidation"].includes(normalized)) return "liquidationTerm";
  if (["limit", "cashadvancelimit", "amountlimit"].includes(normalized)) return "limit";
  if (["duedatebasis", "duebasis", "basis"].includes(normalized)) return "dueDateBasis";
  if (["defaultdisbursementmethod", "disbursementmethod", "defaultpaymentmethod", "paymentmethod", "defaultpaymenttype", "paymenttype"].includes(normalized)) return "defaultPaymentMethod";
  if (["advancedisbursementtype", "advanceaccount"].includes(normalized)) return "advanceAccount";
  if (normalized === "status") return "status";
  return null;
}

export function validateCashAdvanceTypeImportFileSize(file: File) {
  if (file.size < ModuleImportDefaultMinFileSizeBytes) {
    return `Upload a file larger than ${formatFileSize(ModuleImportDefaultMinFileSizeBytes)}.`;
  }
  if (file.size > ModuleImportDefaultMaxFileSizeBytes) {
    return `Upload a file up to ${formatFileSize(ModuleImportDefaultMaxFileSizeBytes)}.`;
  }
  return null;
}

/** Grid-level paste only applies when focus is not inside an editable cell. */
export function isCashAdvanceTypeImportGridPasteTarget(target: EventTarget | null) {
  return !(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement);
}

export function waitForNextCashAdvanceTypeImportBatch() {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, 75);
  });
}

export async function downloadCashAdvanceTypeImportTemplate() {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Cash Advance Types");
    const dueDateBasisColumn = columnLetter("dueDateBasis");
    const statusColumn = columnLetter("status");
    const dueDateBasisLabels = CashAdvanceTypeDueDateBasisOptions.filter((option) => option.value).map((option) => option.label);

    worksheet.addRow([...CashAdvanceTypeImportHeaders]);
    worksheet.getRow(1).font = { bold: true };
    for (let rowNumber = 2; rowNumber <= TemplateValidationRowCount + 1; rowNumber += 1) {
      worksheet.getCell(`${dueDateBasisColumn}${rowNumber}`).dataValidation = {
        allowBlank: true,
        formulae: [`"${dueDateBasisLabels.join(",")}"`],
        showErrorMessage: true,
        type: "list",
      };
      worksheet.getCell(`${statusColumn}${rowNumber}`).dataValidation = {
        allowBlank: true,
        formulae: [`"${Object.values(CashAdvanceTypeImportStatusLabels).join(",")}"`],
        showErrorMessage: true,
        type: "list",
      };
    }
    worksheet.columns = [{ width: 16 }, { width: 28 }, { width: 32 }, { width: 22 }, { width: 14 }, { width: 18 }, { width: 24 }, { width: 12 }, { width: 28 }];

    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `${TemplateFileName}.xlsx`,
    );
  } catch {
    downloadBlob(new Blob([`${CashAdvanceTypeImportHeaders.join(",")}\n`], { type: "text/csv;charset=utf-8" }), `${TemplateFileName}.csv`);
  }
}

function columnLetter(field: CashAdvanceTypeImportColumnId) {
  return String.fromCharCode(65 + CashAdvanceTypeImportFieldOrder.indexOf(field));
}

export async function readCashAdvanceTypeImportFileText(file: File): Promise<string> {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith(".xlsx")) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error("No worksheet was found in the Excel file.");

    const rows: string[][] = [];
    worksheet.eachRow({ includeEmpty: false }, (row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, column) => {
        cells[column - 1] = formatExcelCellValue(cell.value, cell.text);
      });
      rows.push(Array.from(cells, (cell) => cell ?? ""));
    });
    return rows
      .filter((row) => row.some((cell) => cell.trim() !== ""))
      .map((row) => row.join("\t"))
      .join("\n");
  }

  if (/\.(csv|tsv|txt)$/i.test(fileName)) {
    return (await file.text()).replace(/^﻿/, "").trim();
  }

  throw new Error("Please upload an .xlsx, .csv, .tsv, or .txt file.");
}

function formatExcelCellValue(value: unknown, displayText?: string): string {
  const text = String(displayText ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim();
  if (text) return text;
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (Array.isArray(record.richText)) {
      return record.richText
        .map((part) => (typeof part === "object" && part !== null ? String((part as Record<string, unknown>).text ?? "") : ""))
        .join("")
        .replace(/[\r\n\t]+/g, " ")
        .trim();
    }
    if ("text" in record) return String(record.text ?? "").trim();
    if ("result" in record) return formatExcelCellValue(record.result);
  }
  return String(value).replace(/[\r\n\t]+/g, " ").trim();
}
