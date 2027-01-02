import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import {
  CreditDebitTypesImportFieldOrder,
  CreditDebitTypesImportTemplateHeaders,
  CreditDebitTypesImportMaxFileSizeBytes,
} from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { CreditDebitTypesImportHeaderAliases } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesImportHeaderAliases";
import type {
  CreditDebitTypesImportColumnId,
  CreditDebitTypesImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { suggestImportHeaderMapping } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { formatFileSize } from "@gr8books/frontend/shared/utils/file.util";
import type { PostingAccountLookupOption } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsLookupTypes";

let importRowSequence = 0;

export function createBlankCreditDebitTypesImportRow(rowNumber: number): CreditDebitTypesImportPreviewRow {
  return {
    id: `credit-debit-import-${Date.now()}-${++importRowSequence}`,
    rowNumber,
    cellErrors: {},
    rowErrors: [],
    values: { name: "", memoKind: "Credit", description: "", accountCode: "", accountTitle: "", status: "Active" },
  };
}

export function renumberCreditDebitTypesImportRows(rows: CreditDebitTypesImportPreviewRow[]) {
  return rows.map((row, index) => ({ ...row, rowNumber: index + 1 }));
}

export function normalizeImportedCreditDebitTypesCellValue(field: CreditDebitTypesImportColumnId, value: string) {
  const text = /^null$/i.test(value.trim()) ? "" : value;
  if (field === "memoKind") {
    if (/^(credit(?: memo)?|cr|cm|c)$/i.test(text.trim())) return "Credit";
    if (/^(debit(?: memo)?|dr|dm|d)$/i.test(text.trim())) return "Debit";
  }
  if (field === "status") {
    if (!text.trim() || /^(active|yes|true|1)$/i.test(text.trim())) return "Active";
    if (/^(inactive|no|false|0)$/i.test(text.trim())) return "Inactive";
  }
  return text;
}

export function parseCreditDebitTypesImportText(text: string, startRowNumber = 1): CreditDebitTypesImportPreviewRow[] {
  const rows = parseClipboardRows(text.replace(/^\uFEFF/, ""));
  if (!rows.length) return [];
  const mapping = suggestImportHeaderMapping(rows[0], CreditDebitTypesImportTemplateHeaders, CreditDebitTypesImportHeaderAliases);
  const hasHeader = mapping.filter(Boolean).length >= 2;
  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows.map((cells, rowIndex) => {
    const row = createBlankCreditDebitTypesImportRow(startRowNumber + rowIndex);
    CreditDebitTypesImportFieldOrder.forEach((field, fieldIndex) => {
      const index = hasHeader ? mapping.indexOf(CreditDebitTypesImportTemplateHeaders[fieldIndex]) : fieldIndex;
      row.values[field] = normalizeImportedCreditDebitTypesCellValue(field, cells[index] ?? "");
    });
    return row;
  });
}

export async function downloadCreditDebitTypesImportTemplate(accounts: readonly { accountCode: string; accountTitle: string }[] = []) {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Credit and Debit Types");
    worksheet.addRow(CreditDebitTypesImportTemplateHeaders);
    worksheet.columns = [{ width: 30 }, { width: 20 }, { width: 42 }, { width: 22 }, { width: 36 }, { width: 15 }];
    worksheet.getRow(1).font = { bold: true };
    worksheet.getColumn(4).numFmt = "@";
    addImportTemplateSelections(workbook, worksheet, CreditDebitTypesImportTemplateHeaders, { "Memo Category": ["Credit", "Debit"], "Status": ["Active", "Inactive"], "Default Account Code": accounts.map((account) => account.accountCode), "Default Account Title": accounts.map((account) => account.accountTitle) });
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      "credit-debit-types-import-template.xlsx",
    );
  } catch {
    downloadBlob(
      new Blob([CreditDebitTypesImportTemplateHeaders.join(",")], { type: "text/csv;charset=utf-8" }),
      "credit-debit-types-import-template.csv",
    );
  }
}

export function validateCreditDebitTypesImportFileSize(file: File) {
  if (!file.size) return "The import file is empty.";
  if (file.size > CreditDebitTypesImportMaxFileSizeBytes)
    return `Upload a file up to ${formatFileSize(CreditDebitTypesImportMaxFileSizeBytes)}.`;
  return null;
}

export function isCreditDebitTypesImportGridPasteTarget(target: EventTarget | null) {
  return !(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement);
}

export function updateCreditDebitTypesImportCell(
  row: CreditDebitTypesImportPreviewRow,
  field: CreditDebitTypesImportColumnId,
  rawValue: string,
  accounts: PostingAccountLookupOption[],
) {
  const value = normalizeImportedCreditDebitTypesCellValue(field, rawValue);
  const values = { ...row.values, [field]: value };
  if (field === "accountCode" || field === "accountTitle") {
    const matches = accounts.filter(
      (account) =>
        (field === "accountCode" ? account.accountCode : account.accountTitle).trim().toLowerCase() === value.trim().toLowerCase(),
    );
    if (matches.length === 1) {
      values.accountCode = matches[0].accountCode;
      values.accountTitle = matches[0].accountTitle;
    } else {
      values[field === "accountCode" ? "accountTitle" : "accountCode"] = "";
    }
  }
  return { ...row, values, formValues: undefined };
}
