import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import type { ChartAccountImportFailure, ChartAccountImportRow } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

export const ChartAccountImportMaxRows = 2000;

/** A code that breaks the structured code format; drafts saved before the flag (2026-12-17) are read by their message. */
export const isCodeFormatFailure = (failure: ChartAccountImportFailure) =>
  failure.codeFormat === true || /set code mode to typed codes|Account code must be a \d+-digit number/.test(failure.message);

type ImportField = Exclude<keyof ChartAccountImportRow, "rowNumber">;

export const ChartAccountImportColumns: Array<{ field: ImportField; label: string; hint: string }> = [
  { field: "accountCode", label: "Account Code", hint: "Your own code, kept as is (up to 20 characters)." },
  { field: "accountTitle", label: "Account Title", hint: "Required." },
  { field: "parentAccountCode", label: "Parent Account Code", hint: "Blank for Major accounts." },
  { field: "accountLevel", label: "Account Level", hint: "MAJOR, SUB1, SUB2, SUB3 or SPECIFIC." },
  { field: "accountType", label: "Account Type", hint: "ASSET, LIABILITY, EQUITY, REVENUE or EXPENSE." },
  { field: "accountNature", label: "Account Nature", hint: "DEBIT or CREDIT." },
  { field: "statementSection", label: "Statement Section", hint: "Optional." },
  { field: "reportAlias", label: "Report Alias", hint: "Optional. The name reports show." },
  { field: "isPostingAccount", label: "Posting Account", hint: "Yes or No. Blank: Yes for SPECIFIC, No otherwise." },
  { field: "contraAccount", label: "Contra Account", hint: "Yes or No. Blank: No." },
  { field: "showTotal", label: "Show Total", hint: "Yes or No. Blank: No." },
  { field: "status", label: "Status", hint: "ACTIVE or INACTIVE. Blank: ACTIVE." },
];

const ListValidations: Partial<Record<ImportField, string>> = {
  accountLevel: '"MAJOR,SUB1,SUB2,SUB3,SPECIFIC"',
  accountType: '"ASSET,LIABILITY,EQUITY,REVENUE,EXPENSE"',
  accountNature: '"DEBIT,CREDIT"',
  isPostingAccount: '"Yes,No"',
  contraAccount: '"Yes,No"',
  showTotal: '"Yes,No"',
  status: '"ACTIVE,INACTIVE"',
};

const SampleRows = [
  ["1000", "Assets", "", "MAJOR", "ASSET", "DEBIT", "Balance Sheet", "No", "No", "Yes", "ACTIVE"],
  ["1100", "Cash", "1000", "SUB1", "ASSET", "DEBIT", "Balance Sheet", "No", "No", "No", "ACTIVE"],
  ["1101", "Cash on Hand", "1100", "SPECIFIC", "ASSET", "DEBIT", "Balance Sheet", "Yes", "No", "No", "ACTIVE"],
];

export async function downloadChartAccountImportTemplate() {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const sheet = workbook.addWorksheet("Chart of Accounts");
  sheet.addRow(ChartAccountImportColumns.map((column) => column.label));
  SampleRows.forEach((row) => sheet.addRow(row));
  sheet.columns = ChartAccountImportColumns.map(() => ({ width: 22 }));
  sheet.getRow(1).font = { bold: true };
  ChartAccountImportColumns.forEach((column, index) => {
    sheet.getCell(1, index + 1).note = column.hint;
    const list = ListValidations[column.field];
    if (!list) return;
    for (let row = 2; row <= ChartAccountImportMaxRows + 1; row++) {
      sheet.getCell(row, index + 1).dataValidation = { type: "list", allowBlank: true, formulae: [list], showErrorMessage: true };
    }
  });

  addImportTemplateSelections(workbook, sheet, ChartAccountImportColumns.map((column) => column.label), Object.fromEntries(ChartAccountImportColumns.map((column) => [column.label, ListValidations[column.field]?.slice(1, -1).split(",") ?? []])));
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "chart-of-accounts-template.xlsx";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
