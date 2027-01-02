import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { ChartAccountImportFields, ChartAccountImportHeaderAliases, type ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartsOfAccountsImportConstants';
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from '@gr8books/frontend/shared/constants/app/AppConstants';
import { parseClipboardRows } from '@gr8books/frontend/shared/utils/clipboard.util';
import { suggestImportHeaderMapping } from '@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore';
import { inferChartAccountImportLevels, inferChartAccountImportParents, normalizeChartAccountImportLevel, uniqueChartAccountImportRows } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartAccountImportHierarchy';
import { carryForwardChartAccountImportTypes, normalizeChartAccountImportName, normalizeChartAccountImportStatementSection, normalizeChartAccountImportType } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartAccountImportValueNormalization';
import { downloadBlob } from '@gr8books/frontend/shared/services/export/ModuleTableExportDownload';

export type ChartAccountImportRow = Record<ChartAccountImportField, string>;
export type ChartAccountImportSource = {
  originalRows: string[][];
  headers: string[];
  rows: string[][];
  mapping: (ChartAccountImportField | null)[];
  hasHeader: boolean;
  assistance: 'ai' | 'rules';
};

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export function suggestChartAccountImportMapping(headers: string[]): (ChartAccountImportField | null)[] {
  const labels = ChartAccountImportFields.map((field) => field.label);
  const aliases = Object.fromEntries(ChartAccountImportFields.map((field) => [field.label, [field.id, ...(ChartAccountImportHeaderAliases[field.id] ?? [])]]));
  return suggestImportHeaderMapping(headers, labels, aliases).map((label) =>
    ChartAccountImportFields.find((field) => field.label === label)?.id ?? null);
}

export async function downloadChartAccountImportTemplate() {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const worksheet = workbook.addWorksheet("Chart of Accounts");
  const headers = ChartAccountImportFields.map((field) => field.label);
  worksheet.addRow(headers);
  worksheet.columns = headers.map(() => ({ width: 24 }));
  addImportTemplateSelections(workbook, worksheet, headers, {
    "Account Level": ["Major Account", "Sub Account 1", "Sub Account 2", "Sub Account 3", "Specific Account"], "Account Type": ["Asset", "Liability", "Equity", "Revenue", "Expense"],
    "Account Nature": ["Debit", "Credit"], "Statement Section": ["Balance Sheet", "Income Statement"],
    "Status": ["Active", "Inactive"], "Posting Account": ["Yes", "No"], "Show in Reports": ["Yes", "No"],
  });
  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "chart-of-accounts-import-template.xlsx");
}

export function createChartAccountImportSource(rows: string[][]): ChartAccountImportSource {
  const originalRows = rows.filter((row) => row.some((cell) => cell?.trim()));
  if (!originalRows.length) throw new Error('No account rows were found.');
  const width = Math.max(...originalRows.map((row) => row.length));
  const headers = Array.from({ length: width }, (_, index) => originalRows[0][index]?.trim() || `Column ${index + 1}`);
  const mapping = suggestChartAccountImportMapping(headers);
  return { originalRows, headers, rows: originalRows.slice(1), mapping, hasHeader: true, assistance: 'rules' };
}

export function setChartAccountImportHeader(source: ChartAccountImportSource, hasHeader: boolean): ChartAccountImportSource {
  if (hasHeader) return createChartAccountImportSource(source.originalRows);
  const width = Math.max(...source.originalRows.map((row) => row.length));
  return { ...source, hasHeader: false, headers: Array.from({ length: width }, (_, index) => `Column ${index + 1}`), rows: source.originalRows, mapping: Array.from({ length: width }, () => null) };
}

export function mapChartAccountImportSource(source: ChartAccountImportSource): ChartAccountImportRow[] {
  const mapped = source.rows.filter((row) => row.some((cell) => cell?.trim())).map((cells) => {
    const row = Object.fromEntries(ChartAccountImportFields.map((field) => [field.id, ''])) as ChartAccountImportRow;
    source.mapping.forEach((field, index) => { if (field) row[field] = cells[index]?.trim() ?? ''; });
    row.accountName = normalizeChartAccountImportName(row.accountName);
    row.accountLevel = normalizeChartAccountImportLevel(row.accountLevel);
    row.accountType = normalizeChartAccountImportType(row.accountType);
    row.normalBalance = row.normalBalance.trim().toUpperCase();
    row.statementSection = normalizeChartAccountImportStatementSection(row.statementSection);
    row.status = normalize(row.status) === 'inactive' ? 'Inactive' : normalize(row.status) === 'active' ? 'Active' : row.status;
    for (const field of ['isPostingAccount', 'showInReports'] as const) {
      if (/^(true|1|yes)$/i.test(row[field])) row[field] = 'Yes';
      else if (/^(false|0|no)$/i.test(row[field])) row[field] = 'No';
    }
    if (/^posting$/i.test(row.isPostingAccount)) row.isPostingAccount = 'Yes';
    if (/^grouping$/i.test(row.isPostingAccount)) row.isPostingAccount = 'No';
    row.status ||= 'Active';
    row.showInReports ||= 'Yes';
    return row;
  });
  const unique = uniqueChartAccountImportRows(mapped);
  const defaulted = carryForwardChartAccountImportTypes(unique).map((row) => ({
    ...row,
    normalBalance: row.normalBalance || (row.accountType ? ['ASSET', 'EXPENSE'].includes(row.accountType) ? 'DEBIT' : 'CREDIT' : ''),
    statementSection: row.statementSection || (row.accountType ? ['REVENUE', 'EXPENSE'].includes(row.accountType) ? 'Income Statement' : 'Balance Sheet' : ''),
  }));
  return inferChartAccountImportParents(inferChartAccountImportLevels(defaulted)).map((row) => ({
    ...row,
    isPostingAccount: row.isPostingAccount || (row.accountLevel === 'SPECIFIC' ? 'Yes' : 'No'),
  }));
}

export async function readChartAccountImportFile(file: File): Promise<ChartAccountImportSource> {
  if (file.size > AppMaxFileUploadSizeBytes) throw new Error(`Upload a file smaller than ${AppMaxFileUploadSizeLabel}.`);
  if (/\.xlsx$/i.test(file.name)) {
    const ExcelJS = await import('exceljs');
    const workbook = new ExcelJS.default.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error('The workbook has no worksheets.');
    const rows: string[][] = [];
    sheet.eachRow((row) => {
      const cells: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, index) => { cells[index - 1] = cell.text; });
      rows.push(cells);
    });
    return createChartAccountImportSource(rows);
  }
  if (!/\.(csv|tsv|txt)$/i.test(file.name)) throw new Error('Upload an .xlsx, .csv, .tsv, or .txt file.');
  return createChartAccountImportSource(parseClipboardRows((await file.text()).replace(/^\uFEFF/, '')));
}
