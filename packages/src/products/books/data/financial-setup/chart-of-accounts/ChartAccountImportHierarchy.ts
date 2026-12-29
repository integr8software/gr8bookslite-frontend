import type { ChartAccountImportRow } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartsOfAccountsImportData';

const normalized = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

const childLevels: Record<string, string[]> = {
  MAJOR: ['SUB1', 'SUB2', 'SUB3', 'SPECIFIC'], SUB1: ['SUB2', 'SUB3', 'SPECIFIC'], SUB2: ['SUB3', 'SPECIFIC'], SUB3: ['SPECIFIC'], SPECIFIC: [],
};

export function canParentChartAccountImportLevel(parentLevel: string, childLevel: string) {
  return childLevels[parentLevel]?.includes(childLevel) ?? false;
}

/** Retain the first account for each source code or title and redirect references to skipped rows. */
export function uniqueChartAccountImportRows<T extends { sourceAccountCode: string; accountTitle: string; parentAccount?: string }>(rows: T[]): T[] {
  const key = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
  const byCode = new Map<string, T>();
  const byName = new Map<string, T>();
  const aliases = new Map<string, string>();
  const kept: T[] = [];
  for (const row of rows) {
    const code = key(row.sourceAccountCode);
    const name = key(row.accountTitle);
    const first = (code && byCode.get(code)) || (name && byName.get(name));
    if (first) {
      const reference = first.sourceAccountCode.trim() || first.accountTitle.trim();
      if (code) { byCode.set(code, first); aliases.set(code, reference); }
      if (name) { byName.set(name, first); aliases.set(name, reference); }
      continue;
    }
    if (code) byCode.set(code, row);
    if (name) byName.set(name, row);
    kept.push(row);
  }
  return kept.map((row) => row.parentAccount && aliases.has(key(row.parentAccount)) ?
    { ...row, parentAccount: aliases.get(key(row.parentAccount))! } : row);
}

export function normalizeChartAccountImportLevel(value: string) {
  const level = normalized(value);
  const known: Record<string, string> = {
    major: 'MAJOR', majoraccount: 'MAJOR', accounttype: 'MAJOR',
    assets: 'MAJOR', liabilities: 'MAJOR', equity: 'MAJOR', revenue: 'MAJOR', income: 'MAJOR', expenses: 'MAJOR',
    sub1: 'SUB1', subaccount1: 'SUB1', accountsubtype: 'SUB1', subtype: 'SUB1', main: 'SUB1', mainaccount: 'SUB1', mainaccounts: 'SUB1', mainacct: 'SUB1', mainaccts: 'SUB1',
    sub2: 'SUB2', subaccount2: 'SUB2', category: 'SUB2', accountcategory: 'SUB2',
    sub3: 'SUB3', subaccount3: 'SUB3', subcategory: 'SUB3', accountsubcategory: 'SUB3',
    specific: 'SPECIFIC', specificaccount: 'SPECIFIC', subaccount: 'SPECIFIC', postingaccount: 'SPECIFIC',
  };
  return known[level] ?? value.trim().toUpperCase();
}

function levelFromSourceCode(sourceCode: string) {
  const code = sourceCode.trim();
  if (!/^\d{7}$|^\d{10}$/.test(code)) return '';
  if (code.length === 10) {
    if (code.slice(7) !== '000') return 'SPECIFIC';
    if (code.slice(5, 7) !== '00') return 'SUB3';
    if (code.slice(3, 5) !== '00') return 'SUB2';
    if (code.slice(1, 3) !== '00') return 'SUB1';
    return 'MAJOR';
  }
  if (!code.endsWith('000')) return 'SPECIFIC';
  if (!code.endsWith('0000')) return 'SUB3';
  if (!code.endsWith('00000')) return 'SUB2';
  if (!code.endsWith('000000')) return 'SUB1';
  return 'MAJOR';
}

/** Infer only levels supported by the uploaded code, posting flag, or explicit parent; uncertain rows stay editable. */
export function inferChartAccountImportLevels(rows: ChartAccountImportRow[]) {
  const resolved: ChartAccountImportRow[] = [];
  for (const row of rows) {
    if (row.accountLevel.trim()) { resolved.push(row); continue; }
    const reference = normalized(row.parentAccount);
    const parent = reference ? resolved.find((candidate) =>
      normalized(candidate.sourceAccountCode) === reference || normalized(candidate.accountTitle) === reference) : undefined;
    const nextGroupingLevel: Record<string, string> = { MAJOR: 'SUB1', SUB1: 'SUB2', SUB2: 'SUB3' };
    const groupingFromParent = parent && row.isPostingAccount === 'No' ? nextGroupingLevel[parent.accountLevel] ?? '' : '';
    const onlyChildLevel = parent && row.isPostingAccount !== 'No' ?
      parent.accountLevel === 'SUB3' ? 'SPECIFIC' :
        parent.accountLevel === 'MAJOR' && !['REVENUE', 'EXPENSE'].includes(row.accountType) ? 'SUB1' : '' : '';
    const majorNames: Record<string, string[]> = {
      ASSET: ['asset', 'assets'], LIABILITY: ['liability', 'liabilities'], EQUITY: ['equity'],
      REVENUE: ['revenue', 'revenues', 'income'], EXPENSE: ['expense', 'expenses'],
    };
    const namedMajor = !reference && majorNames[row.accountType]?.includes(normalized(row.accountTitle));
    const accountLevel = row.isPostingAccount === 'Yes' ? 'SPECIFIC'
      : levelFromSourceCode(row.sourceAccountCode) || groupingFromParent || onlyChildLevel || (namedMajor ? 'MAJOR' : '') ||
        (!reference && !resolved.some((candidate) => candidate.accountType === row.accountType) && row.isPostingAccount === 'No' ? 'MAJOR' : '');
    resolved.push({ ...row, accountLevel });
  }
  return resolved;
}

/** Ordered spreadsheet groups can supply an omitted parent, just as selecting a parent does in Add Account. */
export function inferChartAccountImportParents(rows: ChartAccountImportRow[]) {
  return rows.map((row, index) => {
    if (row.parentAccount.trim()) return row;
    if (!['SUB1', 'SUB2', 'SUB3', 'SPECIFIC'].includes(row.accountLevel)) return row;
    const candidates = rows.slice(0, index).reverse().filter((candidate) =>
      canParentChartAccountImportLevel(candidate.accountLevel, row.accountLevel) && candidate.accountType === row.accountType &&
      candidate.accountTitle.trim() && candidate.isPostingAccount !== 'Yes');
    const sourceCode = row.sourceAccountCode.trim();
    const codedParents = candidates.filter((candidate) => {
      const code = candidate.sourceAccountCode.trim();
      const prefix = code.replace(/0+$/, '');
      return /^\d{7}$|^\d{10}$/.test(code) && code.length === sourceCode.length &&
        prefix.length > 0 && sourceCode !== code && sourceCode.startsWith(prefix);
    });
    const parent = codedParents.sort((left, right) =>
      right.sourceAccountCode.trim().replace(/0+$/, '').length - left.sourceAccountCode.trim().replace(/0+$/, '').length)[0] ?? candidates[0];
    return parent ? { ...row, parentAccount: parent.sourceAccountCode.trim() || parent.accountTitle.trim() } : row;
  });
}
