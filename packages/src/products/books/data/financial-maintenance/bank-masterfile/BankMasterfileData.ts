import {
  BankImportFieldOrder,
  BankImportTemplateSampleRow,
  BankImportTemplateHeaders,
  BankMasterfileAccountTypeOptions,
  BankMasterfileCashInBankAccountTitle,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import { AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import {
  ModuleImportDefaultMaxFileSizeBytes,
  ModuleImportDefaultMinFileSizeBytes,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import type {
  BankImportColumnId,
  BankImportPreviewRow,
  BankMasterfile,
  BankMasterfileFormValues,
  BankMasterfileStatus,
} from "@gr8books/frontend/products/books/types/financial-maintenance/bank-masterfile/BankMasterfileTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";

export const BankMasterfileInitialFormValues: BankMasterfileFormValues = {
  bankName: "",
  branch: "",
  accountNumber: "",
  accountType: "Checking",
  currencyCode: "PHP",
  isDefault: false,
  seriesStart: "",
  seriesEnd: "",
  seriesDigits: "",
  status: "Active",
};

export function getBankCheckNumberKey(checkNo: string): string {
  const normalized = checkNo.trim();
  return /^\d+$/.test(normalized) ? String(Number(normalized)) : normalized.toLowerCase();
}

export function createCheckNumberFromBank(
  bank: { seriesStart?: string; seriesEnd?: string; seriesDigits?: string },
  usedCheckNumbers = new Set<string>(),
): string {
  const seriesStart = Number.parseInt(bank.seriesStart ?? "", 10);
  if (!Number.isFinite(seriesStart)) return "";

  const seriesEnd = Number.parseInt(bank.seriesEnd ?? "", 10);
  const digits = Number.parseInt(bank.seriesDigits ?? "", 10);
  const minimumDigits = Number.isFinite(digits) && digits > 0 ? digits : bank.seriesStart?.length || 1;
  for (let nextCheckNo = seriesStart; !Number.isFinite(seriesEnd) || nextCheckNo <= seriesEnd; nextCheckNo += 1) {
    const formattedCheckNo = String(nextCheckNo).padStart(minimumDigits, "0");
    if (!usedCheckNumbers.has(getBankCheckNumberKey(formattedCheckNo))) return formattedCheckNo;
  }
  return "";
}

// Same padding rule as createCheckNumberFromBank, so the preview matches issued check numbers.
export function buildBankCheckNumberPreview(bank: { seriesStart: string; seriesEnd: string; seriesDigits: string }): string {
  const digits = Number.parseInt(bank.seriesDigits, 10);
  const minimumDigits = Number.isFinite(digits) && digits > 0 ? digits : bank.seriesStart.length || 1;
  const formatCheckNo = (value: string) => {
    const checkNo = Number.parseInt(value, 10);
    return Number.isFinite(checkNo) ? String(checkNo).padStart(minimumDigits, "0") : "";
  };
  const seriesStart = formatCheckNo(bank.seriesStart);
  const seriesEnd = formatCheckNo(bank.seriesEnd);
  if (!seriesStart) return "";
  return seriesEnd ? `${seriesStart} – ${seriesEnd}` : seriesStart;
}

export function createBankMasterfileFormValues(bank: BankMasterfile): BankMasterfileFormValues {
  return {
    bankName: bank.bankName,
    branch: bank.branch,
    accountNumber: bank.accountNumber,
    accountType: bank.accountType || "Checking",
    currencyCode: bank.currencyCode || "PHP",
    isDefault: bank.isDefault,
    seriesStart: bank.seriesStart,
    seriesEnd: bank.seriesEnd,
    seriesDigits: bank.seriesDigits,
    status: bank.status,
  };
}

export function updateBankMasterfileFromForm(bank: BankMasterfile, values: BankMasterfileFormValues): BankMasterfile {
  return {
    ...bank,
    ...values,
    bankName: values.bankName.trim(),
    branch: values.branch.trim(),
    accountNumber: values.accountNumber.trim(),
    accountType: values.accountType.trim(),
    currencyCode: values.currencyCode.trim(),
    seriesStart: values.seriesStart.trim(),
    seriesEnd: values.seriesEnd.trim(),
    seriesDigits: values.seriesDigits.trim(),
    accountName: buildBankMasterfileAccountName(values),
    accountTitle: buildBankMasterfileAccountName(values),
  };
}

export function buildBankMasterfileAccountName(values: Pick<BankMasterfileFormValues, "bankName" | "branch" | "accountNumber">) {
  return [BankMasterfileCashInBankAccountTitle, values.bankName.trim(), values.branch.trim(), values.accountNumber.trim()]
    .filter(Boolean)
    .join(" - ");
}

export function countUniqueBankNames(banks: Pick<BankMasterfile, "bankName">[]) {
  const names = new Set(banks.map((bank) => bank.bankName.trim().toLowerCase()).filter(Boolean));

  return names.size;
}

export function createBlankRow(rowNumber: number): BankImportPreviewRow {
  return {
    id: `bank-import-${Date.now()}-${rowNumber}`,
    rowNumber,
    cellErrors: {},
    rowErrors: [],
    values: {
      bankName: "",
      branch: "",
      accountNumber: "",
      accountType: "Checking",
      currencyCode: "PHP",
      seriesStart: "",
      seriesEnd: "",
      seriesDigits: "",
      isDefault: false,
      status: "Active",
    },
  };
}

export function parseBankImportRows(rows: string[][], startRowNumber = 1): BankImportPreviewRow[] {
  const meaningfulRows = rows.filter((row) => row.some((cell) => cell.trim()));
  if (meaningfulRows.length === 0) return [];

  const headerIndexes = getHeaderIndexes(meaningfulRows[0]);
  const hasHeader = Object.keys(headerIndexes).length >= 2;
  const dataRows = hasHeader ? meaningfulRows.slice(1) : meaningfulRows;

  return dataRows.map((cells, index) => {
    const rowNumber = startRowNumber + index;
    const row = createBlankRow(rowNumber);
    const values = { ...row.values };

    BankImportFieldOrder.forEach((field, fieldIndex) => {
      const sourceIndex = headerIndexes[field] ?? fieldIndex;
      const rawValue = cells[sourceIndex]?.trim() ?? "";
      (values as Record<string, string | boolean>)[field] = normalizeCellValue(field, rawValue);
    });

    return {
      ...row,
      id: `bank-import-${Date.now()}-${rowNumber}-${index}`,
      values,
    };
  });
}

export function normalizeCellValue(field: BankImportColumnId, value: string | boolean): never {
  if (field === "isDefault") {
    return parseBoolean(value) as never;
  }
  if (field === "status") {
    return parseStatus(String(value)) as never;
  }
  if (field === "accountType") {
    const normalized = String(value).trim().toLowerCase();
    return (BankMasterfileAccountTypeOptions.find((option) => option.toLowerCase() === normalized) ?? String(value).trim()) as never;
  }
  if (field === "currencyCode") return String(value).trim().toUpperCase() as never;
  return String(value) as never;
}

export function cleanBankValues(values: BankMasterfileFormValues) {
  return {
    ...values,
    bankName: values.bankName.trim(),
    branch: values.branch.trim(),
    accountNumber: values.accountNumber.trim(),
    currencyCode: values.currencyCode.trim().toUpperCase(),
    seriesStart: values.seriesStart.trim(),
    seriesEnd: values.seriesEnd.trim(),
    seriesDigits: values.seriesDigits.trim(),
  };
}

export function renumberRows(rows: BankImportPreviewRow[]) {
  return rows.map((row, index) => ({ ...row, rowNumber: index + 1 }));
}

export function getNextRowNumber(rows: BankImportPreviewRow[]) {
  return rows.length + 1;
}

export function getPreviewRowContentKey(row: BankImportPreviewRow) {
  return BankImportFieldOrder.map((field) => String(row.values[field]).trim().toLowerCase()).join("|");
}

function getHeaderIndexes(row: string[]) {
  const indexes: Partial<Record<BankImportColumnId, number>> = {};

  row.forEach((cell, index) => {
    const field = normalizeHeader(cell);
    if (field) indexes[field] = index;
  });

  return indexes;
}

function normalizeHeader(value: string): BankImportColumnId | null {
  const header = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const headers: Record<string, BankImportColumnId> = {
    bank: "bankName",
    bankname: "bankName",
    branch: "branch",
    accountnumber: "accountNumber",
    accountno: "accountNumber",
    accounttype: "accountType",
    currency: "currencyCode",
    currencycode: "currencyCode",
    seriesstart: "seriesStart",
    seriesend: "seriesEnd",
    seriesdigits: "seriesDigits",
    default: "isDefault",
    isdefault: "isDefault",
    status: "status",
  };

  return headers[header] ?? null;
}

export async function readBankImportFile(file: File) {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith(".xlsx")) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error("No worksheet was found in the Excel file.");

    const rows: string[][] = [];
    worksheet.eachRow((row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
        cells[columnNumber - 1] = formatExcelValue(cell.value, cell.text);
      });
      rows.push(cells);
    });
    return rows;
  }

  if ([".csv", ".tsv", ".txt"].some((extension) => fileName.endsWith(extension))) {
    return parseTabularText(await file.text());
  }

  throw new Error("Please upload an .xlsx, .csv, .tsv, or .txt file.");
}

export function parseTabularText(text: string) {
  const normalized = text.replace(/^\uFEFF/, "").trim();
  if (!normalized) return [];
  return normalized.includes("\t") ? normalized.split(/\r?\n/).map((line) => line.split("\t")) : parseCsvRows(normalized);
}

function parseCsvRows(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  row.push(cell);
  rows.push(row);
  return rows;
}

export async function downloadBankImportTemplate() {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Bank Accounts");
    worksheet.addRow([...BankImportTemplateHeaders]);
    worksheet.addRow([...BankImportTemplateSampleRow]);
    worksheet.getRow(1).font = { bold: true };
    worksheet.columns.forEach((column) => {
      column.width = 18;
    });
    for (let row = 2; row <= 250; row += 1) {
      worksheet.getCell(`D${row}`).dataValidation = {
        type: "list",
        allowBlank: false,
        formulae: [`"${BankMasterfileAccountTypeOptions.join(",")}"`],
      };
    }
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "bank-masterfile-import-template.xlsx",
    );
  } catch {
    downloadBlob(
      new Blob(
        [
          `${BankImportTemplateHeaders.join(",")}\nBDO,Makati,1234567890,Checking,PHP,,,\n`,
          `${BankImportTemplateHeaders.join(",")}\n${BankImportTemplateSampleRow.join(",")}\n`,
        ],
        { type: "text/csv;charset=utf-8" },
      ),
      "bank-masterfile-import-template.csv",
    );
  }
}

function formatExcelValue(value: unknown, displayText?: string) {
  if (displayText?.trim()) return displayText.trim();
  if (value === null || value === undefined) return "";
  if (typeof value === "object" && "result" in value) {
    return formatExcelValue((value as { result?: unknown }).result);
  }
  return String(value);
}

function parseBoolean(value: string | boolean) {
  if (typeof value === "boolean") return value;
  return ["yes", "true", "1", "default"].includes(value.trim().toLowerCase());
}

function parseStatus(value: string): BankMasterfileStatus {
  return value.trim().toLowerCase() === "inactive" ? "Inactive" : "Active";
}

export function validateImportFileSize(file: File) {
  if (file.size < ModuleImportDefaultMinFileSizeBytes) return "The selected file is empty.";
  if (file.size > ModuleImportDefaultMaxFileSizeBytes) {
    return `Upload a file up to ${AppMaxFileUploadSizeLabel}.`;
  }
  return null;
}

export function waitForNextBatch() {
  return new Promise<void>((resolve) => window.setTimeout(resolve, 0));
}

export function getBankMasterfileTableMinWidthClassName(visibleColumnCount: number) {
  if (visibleColumnCount >= 10) return "min-w-[136rem]";
  if (visibleColumnCount === 9) return "min-w-[122rem]";
  if (visibleColumnCount === 8) return "min-w-[108rem]";
  if (visibleColumnCount === 7) return "min-w-[94rem]";
  if (visibleColumnCount === 6) return "min-w-[80rem]";
  return "min-w-[64rem]";
}
