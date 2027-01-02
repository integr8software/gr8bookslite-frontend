import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { formatFundImportOption } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsImportLookupData";
import {
  FundsImportFieldOrder,
  FundsImportTemplateHeaders,
  FundsImportMaxFileSizeBytes,
} from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsImportConstants";
import { FundsImportHeaderAliases } from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsImportHeaderAliases";
import type {
  FundImportLookups,
  FundsImportColumnId,
  FundsImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsImportTypes";
import { suggestImportHeaderMapping } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { formatFileSize } from "@gr8books/frontend/shared/utils/file.util";

let importRowSequence = 0;

export function createBlankFundsImportRow(rowNumber: number): FundsImportPreviewRow {
  return {
    id: `funds-import-${Date.now()}-${++importRowSequence}`,
    rowNumber,
    cellErrors: {},
    rowErrors: [],
    values: { fundName: "", classification: "PETTY_CASH", custodian: "", responsibilityCenter: "", accountingMethod: "IMPREST", fundAccount: "", cashOverAccount: "", cashShortAccount: "", project: "", currency: "PHP", remarks: "" },
  };
}

export function renumberFundsImportRows(rows: FundsImportPreviewRow[]) {
  return rows.map((row, index) => ({ ...row, rowNumber: index + 1 }));
}

export function normalizeImportedFundsCellValue(field: FundsImportColumnId, value: string) {
  const text = /^null$/i.test(value.trim()) ? "" : value.trim();
  if (field === "classification") {
    if (!text || /^(petty[ _-]?cash(?: fund)?|pcf)$/i.test(text)) return "PETTY_CASH";
    if (/^(revolving[ _-]?fund|rf|rff)$/i.test(text)) return "REVOLVING_FUND";
  }
  if (field === "accountingMethod") {
    if (!text || /^imprest$/i.test(text)) return "IMPREST";
    if (/^fluctuating$/i.test(text)) return "FLUCTUATING";
  }
  if (field === "currency" && !text) return "PHP";
  return text;
}

export function parseFundsImportText(text: string, startRowNumber = 1): FundsImportPreviewRow[] {
  const rows = parseClipboardRows(text.replace(/^\uFEFF/, ""));
  if (!rows.length) return [];
  const mapping = suggestImportHeaderMapping(rows[0], FundsImportTemplateHeaders, FundsImportHeaderAliases);
  const hasHeader = mapping.filter(Boolean).length >= 2;
  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows.map((cells, rowIndex) => {
    const row = createBlankFundsImportRow(startRowNumber + rowIndex);
    FundsImportFieldOrder.forEach((field, fieldIndex) => {
      const index = hasHeader ? mapping.indexOf(FundsImportTemplateHeaders[fieldIndex]) : fieldIndex;
      row.values[field] = normalizeImportedFundsCellValue(field, cells[index] ?? "");
    });
    return row;
  });
}

export async function downloadFundsImportTemplate(lookups: FundImportLookups = {}) {
  try {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    const worksheet = workbook.addWorksheet("Funds");
    worksheet.addRow(FundsImportTemplateHeaders);
    worksheet.columns = FundsImportTemplateHeaders.map(() => ({ width: 28 }));
    worksheet.getRow(1).font = { bold: true };
    worksheet.columns.forEach((column) => { column.numFmt = "@"; });
    addImportTemplateSelections(workbook, worksheet, FundsImportTemplateHeaders, {
      "Fund Type": ["Petty Cash Fund", "Revolving Fund"], "Accounting Method": ["Imprest", "Fluctuating"],
      ...Object.fromEntries(FundsImportFieldOrder.map((field, index) => [FundsImportTemplateHeaders[index], lookups[field]?.map(formatFundImportOption) ?? []]).filter(([, values]) => values.length)),
    });
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      "funds-import-template.xlsx",
    );
  } catch {
    downloadBlob(
      new Blob([FundsImportTemplateHeaders.join(",")], { type: "text/csv;charset=utf-8" }),
      "funds-import-template.csv",
    );
  }
}

export function validateFundsImportFileSize(file: File) {
  if (!file.size) return "The import file is empty.";
  if (file.size > FundsImportMaxFileSizeBytes)
    return `Upload a file up to ${formatFileSize(FundsImportMaxFileSizeBytes)}.`;
  return null;
}

export function isFundsImportGridPasteTarget(target: EventTarget | null) {
  return !(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement);
}

export function updateFundsImportCell(
  row: FundsImportPreviewRow,
  field: FundsImportColumnId,
  rawValue: string,
) {
  return { ...row, values: { ...row.values, [field]: normalizeImportedFundsCellValue(field, rawValue) }, formValues: undefined };
}
