import { ChartAccountImportFields, type ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportConstants';
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from '@gr8books/frontend/shared/constants/app/AppConstants';
import { parseClipboardRows } from '@gr8books/frontend/shared/utils/clipboard.util';

export type ChartAccountImportRow = Record<ChartAccountImportField, string>;
export type ChartAccountImportSource = {
  originalRows: string[][];
  headers: string[];
  rows: string[][];
  mapping: (ChartAccountImportField | null)[];
  hasHeader: boolean;
  assistance: 'ai' | 'rules';
};

const aliases: Partial<Record<ChartAccountImportField, string[]>> = {
  accountName: ['title', 'name', 'account title'],
  sourceAccountCode: ['account code', 'account number', 'code', 'old account code'],
  accountLevel: ['level', 'hierarchy level'],
  parentAccount: ['parent', 'parent code', 'parent account code', 'parent account name'],
  accountType: ['type', 'classification'],
  normalBalance: ['normal balance', 'nature', 'debit credit'],
  statementSection: ['financial statement', 'report section'],
  status: ['account status'],
  isPostingAccount: ['allow posting', 'is posting account'],
  showInReports: ['show total', 'reporting'],
  currency: ['currency code'],
  currencyExchangeRate: ['exchange rate'],
};
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export function createChartAccountImportSource(rows: string[][]): ChartAccountImportSource {
  const originalRows = rows.filter((row) => row.some((cell) => cell?.trim()));
  if (!originalRows.length) throw new Error('No account rows were found.');
  const width = Math.max(...originalRows.map((row) => row.length));
  const headers = Array.from({ length: width }, (_, index) => originalRows[0][index]?.trim() || `Column ${index + 1}`);
  const used = new Set<ChartAccountImportField>();
  const mapping = headers.map((header) => {
    const field = ChartAccountImportFields.find((candidate) => [candidate.id, candidate.label, ...(aliases[candidate.id] ?? [])].some((alias) => normalize(alias) === normalize(header)))?.id ?? null;
    if (!field || used.has(field)) return null;
    used.add(field);
    return field;
  });
  return { originalRows, headers, rows: originalRows.slice(1), mapping, hasHeader: true, assistance: 'rules' };
}

export function setChartAccountImportHeader(source: ChartAccountImportSource, hasHeader: boolean): ChartAccountImportSource {
  if (hasHeader) return createChartAccountImportSource(source.originalRows);
  const width = Math.max(...source.originalRows.map((row) => row.length));
  return { ...source, hasHeader: false, headers: Array.from({ length: width }, (_, index) => `Column ${index + 1}`), rows: source.originalRows, mapping: Array.from({ length: width }, () => null) };
}

export function mapChartAccountImportSource(source: ChartAccountImportSource): ChartAccountImportRow[] {
  return source.rows.filter((row) => row.some((cell) => cell?.trim())).map((cells) => {
    const row = Object.fromEntries(ChartAccountImportFields.map((field) => [field.id, ''])) as ChartAccountImportRow;
    source.mapping.forEach((field, index) => { if (field) row[field] = cells[index]?.trim() ?? ''; });
    const level = normalize(row.accountLevel);
    row.accountLevel = ({ major: 'MAJOR', majoraccount: 'MAJOR', sub1: 'SUB1', subaccount1: 'SUB1', sub2: 'SUB2', subaccount2: 'SUB2', sub3: 'SUB3', subaccount3: 'SUB3', specific: 'SPECIFIC', specificaccount: 'SPECIFIC' } as Record<string, string>)[level] ?? row.accountLevel.toUpperCase();
    const type = normalize(row.accountType);
    row.accountType = ({ assets: 'ASSET', asset: 'ASSET', liabilities: 'LIABILITY', liability: 'LIABILITY', equity: 'EQUITY', revenue: 'REVENUE', income: 'REVENUE', expenses: 'EXPENSE', expense: 'EXPENSE' } as Record<string, string>)[type] ?? row.accountType.toUpperCase();
    row.normalBalance = row.normalBalance.trim().toUpperCase();
    const section = normalize(row.statementSection);
    row.statementSection = section === 'balancesheet' ? 'Balance Sheet' : section === 'incomestatement' ? 'Income Statement' : row.statementSection;
    row.status = normalize(row.status) === 'inactive' ? 'Inactive' : normalize(row.status) === 'active' ? 'Active' : row.status;
    for (const field of ['isPostingAccount', 'showInReports'] as const) {
      if (/^(true|1|yes)$/i.test(row[field])) row[field] = 'Yes';
      else if (/^(false|0|no)$/i.test(row[field])) row[field] = 'No';
    }
    const bankType = normalize(row.bankAccountType);
    row.bankAccountType = ({ checking: 'Checking', savings: 'Savings', current: 'Current', timedeposit: 'Time Deposit', creditcard: 'Credit Card' } as Record<string, string>)[bankType] ?? row.bankAccountType;
    row.status ||= 'Active';
    row.isPostingAccount ||= row.accountLevel.toUpperCase() === 'SPECIFIC' ? 'Yes' : 'No';
    row.showInReports ||= 'Yes';
    row.currency ||= 'PHP';
    return row;
  });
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
