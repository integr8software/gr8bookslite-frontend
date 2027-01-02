import { ModuleImportUnsupportedFileMessage } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { isExcelWorkbookFileName } from "@gr8books/frontend/shared/utils/file.util";
import { CashAdvanceQuickEntryImportColumns } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceImportConstants";
import type {
  CashAdvanceQuickEntryImportColumnId,
  CashAdvanceQuickEntryLookups,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceQuickEntryTypes";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";

export type CashAdvanceImportRecord = Record<CashAdvanceQuickEntryImportColumnId, string>;

const normalizeHeader = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Maps sheet rows to template columns by header (label, id or alias), or by position without a header row. */
export function parseCashAdvanceImportRows(rows: string[][]): CashAdvanceImportRecord[] {
  const nonempty = rows.filter((row) => row.some((cell) => cell?.trim()));
  if (!nonempty.length) return [];
  const header = nonempty[0].map((cell) => normalizeHeader(cell ?? ""));
  const hasHeader = header.includes("advancerecipient") || header.includes("amount") || header.includes("cashadvancetype");
  const indexes = CashAdvanceQuickEntryImportColumns.map((column, index) =>
    hasHeader
      ? header.findIndex((value) => value === normalizeHeader(column.id) || value === normalizeHeader(column.label) || column.aliases?.includes(value))
      : index,
  );
  return (hasHeader ? nonempty.slice(1) : nonempty).map(
    (row) =>
      Object.fromEntries(CashAdvanceQuickEntryImportColumns.map((column, index) => [column.id, (indexes[index] >= 0 ? row[indexes[index]] ?? "" : "").trim()])) as CashAdvanceImportRecord,
  );
}

export async function readCashAdvanceImportFile(file: File): Promise<CashAdvanceImportRecord[]> {
  if (file.size > AppMaxFileUploadSizeBytes) throw new Error(`Upload a file smaller than ${AppMaxFileUploadSizeLabel}.`);
  if (isExcelWorkbookFileName(file.name)) {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("The workbook has no worksheets.");
    const rows: string[][] = [];
    sheet.eachRow((row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, index) => {
        // Excel date cells come back as Date values; keep them as YYYY-MM-DD.
        cells[index - 1] = cell.value instanceof Date ? cell.value.toISOString().slice(0, 10) : cell.text;
      });
      rows.push(cells);
    });
    return parseCashAdvanceImportRows(rows);
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error(ModuleImportUnsupportedFileMessage);
  return parseCashAdvanceImportRows(parseClipboardRows((await file.text()).replace(/^﻿/, "")));
}

/** Template with headers, an example row, and a Lists sheet of valid names to pick from. */
export async function downloadCashAdvanceImportTemplate(lookups: CashAdvanceQuickEntryLookups, fileName: string) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const sheet = workbook.addWorksheet("Cash Advances");
  sheet.addRow(CashAdvanceQuickEntryImportColumns.map((column) => column.label));
  sheet.columns = CashAdvanceQuickEntryImportColumns.map((column) => ({ width: column.id === "particulars" || column.id === "remarks" ? 36 : 22 }));
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: "frozen", ySplit: 1 }];

  const lists = workbook.addWorksheet("Lists");
  const listColumns: { title: string; values: string[]; columnId: CashAdvanceQuickEntryImportColumnId }[] = [
    { title: "Cash Advance Type", values: lookups.cashAdvanceTypes.map((option) => option.name), columnId: "cashAdvanceTypeId" },
    { title: "Employee", values: lookups.employees.map((option) => option.name), columnId: "recipientCode" },
    { title: "Responsibility Center", values: lookups.responsibilityCenters.map((option) => option.name), columnId: "responsibilityCenter" },
    { title: "Project", values: lookups.projects.map((option) => option.name), columnId: "projectName" },
    { title: "Payment Method", values: lookups.paymentMethods.map((option) => option.name), columnId: "paymentMethod" },
    { title: "From Bank", values: lookups.banks.map((option) => option.name), columnId: "fromBankId" },
  ];
  listColumns.forEach((list, listIndex) => {
    const column = listIndex + 1;
    lists.getCell(1, column).value = list.title;
    lists.getCell(1, column).font = { bold: true };
    list.values.forEach((value, valueIndex) => (lists.getCell(valueIndex + 2, column).value = value));
    lists.getColumn(column).width = 30;
    if (!list.values.length) return;
    const letter = lists.getColumn(column).letter;
    const formula = `CashAdvanceSelection${column}`;
    workbook.definedNames.add(`'Lists'!${letter}$2:${letter}${list.values.length + 1}`, formula);
    const targetColumns = list.columnId === "recipientCode" ? ["requestorCode", "recipientCode"] : [list.columnId];
    for (const columnId of targetColumns) {
      const sheetColumn = CashAdvanceQuickEntryImportColumns.findIndex((item) => item.id === columnId) + 1;
      for (let rowIndex = 2; rowIndex <= 201; rowIndex++) {
        sheet.getCell(rowIndex, sheetColumn).dataValidation = { type: "list", allowBlank: true, formulae: [formula], showErrorMessage: false };
      }
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
