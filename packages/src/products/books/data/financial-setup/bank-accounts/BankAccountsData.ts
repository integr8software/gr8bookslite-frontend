import { addImportTemplateSelections, accountTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { isExcelWorkbookFileName } from "@gr8books/frontend/shared/utils/file.util";
import {
  BankImportFieldOrder,
  BankImportTemplateSampleRow,
  BankImportTemplateHeaders,
  BankAccountsAccountTypeOptions,
  BankAccountsCashInBankAccountTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ModuleImportDefaultMaxFileSizeBytes, ModuleImportDefaultMinFileSizeBytes, ModuleImportUnsupportedFileMessage } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import type {
  BankImportColumnId,
  BankImportPreviewRow,
  BankAccounts,
  BankAccountsFormValues,
  BankAccountsStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { getBankImportCurrencyDefaults } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankImportCurrencyDefaults";

export const BankAccountsInitialFormValues: BankAccountsFormValues = {
  coaId: "",
  accountCode: "",
  bankName: "",
  branch: "",
  accountNumber: "",
  accountType: "Checking",
  currencyCode: "PHP",
  currencyExchangeRate: "1.00",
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

export function createBankAccountsFormValues(bank: BankAccounts): BankAccountsFormValues {
  return {
    coaId: bank.coaId,
    accountCode: bank.accountCode,
    bankName: bank.bankName,
    branch: bank.branch,
    accountNumber: bank.accountNumber,
    accountType: bank.accountType || "Checking",
    currencyCode: bank.currencyCode || "PHP",
    currencyExchangeRate: bank.currencyExchangeRate,
    isDefault: bank.isDefault,
    seriesStart: bank.seriesStart,
    seriesEnd: bank.seriesEnd,
    seriesDigits: bank.seriesDigits,
    status: bank.status,
  };
}

export function updateBankAccountsFromForm(bank: BankAccounts, values: BankAccountsFormValues): BankAccounts {
  return {
    ...bank,
    ...values,
    bankName: values.bankName.trim(),
    branch: values.branch.trim(),
    accountNumber: values.accountNumber.trim(),
    accountType: values.accountType.trim(),
    currencyCode: values.currencyCode.trim(),
    currencyExchangeRate: values.currencyExchangeRate.trim(),
    seriesStart: values.seriesStart.trim(),
    seriesEnd: values.seriesEnd.trim(),
    seriesDigits: values.seriesDigits.trim(),
    accountName: buildBankAccountsAccountName(values),
  };
}

export function buildBankAccountsAccountName(values: Pick<BankAccountsFormValues, "bankName" | "branch" | "accountNumber">) {
  return [BankAccountsCashInBankAccountTitle, values.bankName.trim(), values.branch.trim(), values.accountNumber.trim()]
    .filter(Boolean)
    .join(" - ");
}

export function countUniqueBankNames(banks: Pick<BankAccounts, "bankName">[]) {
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
      coaId: "",
      accountCode: "",
      bankName: "",
      branch: "",
      accountNumber: "",
      accountType: "Checking",
      currencyCode: "PHP",
      currencyExchangeRate: "1.00",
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

    Object.assign(values, getBankImportCurrencyDefaults(values.currencyCode, values.currencyExchangeRate));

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
    return (BankAccountsAccountTypeOptions.find((option) => option.toLowerCase() === normalized) ?? String(value).trim()) as never;
  }
  if (field === "currencyCode") return (String(value).trim().toUpperCase() || "PHP") as never;
  return String(value) as never;
}

export function cleanBankValues(values: BankAccountsFormValues) {
  return {
    ...values,
    accountCode: values.accountCode.trim(),
    bankName: values.bankName.trim(),
    branch: values.branch.trim(),
    accountNumber: values.accountNumber.trim(),
    currencyCode: values.currencyCode.trim().toUpperCase(),
    currencyExchangeRate: values.currencyExchangeRate.trim().replace(/,/g, ""),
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
    exchangerate: "currencyExchangeRate",
    rate: "currencyExchangeRate",
    seriesstart: "seriesStart",
    seriesend: "seriesEnd",
    seriesdigits: "seriesDigits",
    default: "isDefault",
    isdefault: "isDefault",
    status: "status",
    accountcode: "accountCode",
    coacode: "accountCode",
  };

  return headers[header] ?? null;
}

export async function readBankImportFile(file: File) {
  const fileName = file.name.toLowerCase();

  if (isExcelWorkbookFileName(fileName)) {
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

  throw new Error(ModuleImportUnsupportedFileMessage);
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

export async function downloadBankImportTemplate(accounts: readonly { accountCode: string; accountTitle: string }[] = [], currencies: readonly string[] = ["PHP"]) {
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
        formulae: [`"${BankAccountsAccountTypeOptions.join(",")}"`],
      };
    }
    addImportTemplateSelections(workbook, worksheet, BankImportTemplateHeaders, { "Account Type": BankAccountsAccountTypeOptions, "Currency": currencies, "Status": ["Active", "Inactive"], ...accountTemplateSelections(accounts) });
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "bank-accounts-import-template.xlsx",
    );
  } catch {
    downloadBlob(
      new Blob(
        [
          `${BankImportTemplateHeaders.join(",")}\nBDO,Makati,1234567890,Checking,PHP,1.00,,,,,Active\n`,
          `${BankImportTemplateHeaders.join(",")}\n${BankImportTemplateSampleRow.join(",")}\n`,
        ],
        { type: "text/csv;charset=utf-8" },
      ),
      "bank-accounts-import-template.csv",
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

function parseStatus(value: string): BankAccountsStatus {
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

export function getBankAccountsTableMinWidthClassName(visibleColumnCount: number) {
  if (visibleColumnCount >= 10) return "min-w-[136rem]";
  if (visibleColumnCount === 9) return "min-w-[122rem]";
  if (visibleColumnCount === 8) return "min-w-[108rem]";
  if (visibleColumnCount === 7) return "min-w-[94rem]";
  if (visibleColumnCount === 6) return "min-w-[80rem]";
  return "min-w-[64rem]";
}
