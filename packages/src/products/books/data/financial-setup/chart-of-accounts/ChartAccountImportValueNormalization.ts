const compact = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '');

const accountTypes = {
  ASSET: ['asset', 'assets', 'ast', 'current assets', 'fixed assets'],
  LIABILITY: ['liability', 'liabilities', 'liab', 'liabs'],
  EQUITY: ['equity', 'equities', 'owners equity', 'capital'],
  REVENUE: ['revenue', 'revenues', 'rev', 'income', 'sales income'],
  EXPENSE: ['expense', 'expenses', 'exp', 'expenditure', 'cost'],
} as const;

const statementSections = {
  'Balance Sheet': ['balance sheet', 'balance sht', 'bs', 'statement of financial position', 'financial position', 'sfp'],
  'Income Statement': ['income statement', 'income stmt', 'income', 'is', 'profit and loss', 'profit or loss', 'profit loss', 'p&l', 'pnl', 'statement of comprehensive income'],
} as const;

function editDistance(left: string, right: string) {
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let index = 1; index <= left.length; index++) {
    const current = [index];
    for (let other = 1; other <= right.length; other++) {
      current[other] = Math.min(current[other - 1] + 1, previous[other] + 1, previous[other - 1] + (left[index - 1] === right[other - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[right.length];
}

function selectKnownValue<T extends string>(value: string, choices: Record<T, readonly string[]>): string {
  const normalized = compact(value);
  if (!normalized) return '';
  const exact = Object.entries(choices).filter(([, aliases]) => (aliases as string[]).some((alias) => compact(alias) === normalized));
  if (exact.length === 1) return exact[0][0];
  if (exact.length > 1) return value.trim();
  const contained = Object.entries(choices).filter(([, aliases]) => (aliases as string[]).some((alias) => compact(alias).length >= 5 && normalized.includes(compact(alias))));
  if (contained.length === 1) return contained[0][0];
  if (contained.length > 1) return value.trim();
  const close = Object.entries(choices).filter(([, aliases]) => (aliases as string[]).some((alias) => {
    const candidate = compact(alias);
    return Math.min(normalized.length, candidate.length) >= 4 && editDistance(normalized, candidate) <= (Math.max(normalized.length, candidate.length) >= 8 ? 2 : 1);
  }));
  return close.length === 1 ? close[0][0] : value.trim();
}

export const normalizeChartAccountImportType = (value: string) => selectKnownValue(value, accountTypes);
export const normalizeChartAccountImportStatementSection = (value: string) => selectKnownValue(value, statementSections);
export const normalizeChartAccountImportName = (value: string) => value.normalize('NFKC').trim().replace(/\s+/g, ' ');

/** Blank or unrecognized types inherit the preceding resolved row's type in spreadsheet order. */
export function carryForwardChartAccountImportTypes<T extends { accountType: string }>(rows: T[]): T[] {
  const knownTypes = new Set<string>(Object.keys(accountTypes));
  let previousType = '';
  return rows.map((row) => {
    const accountType = knownTypes.has(row.accountType) ? row.accountType : previousType || row.accountType;
    if (knownTypes.has(accountType)) previousType = accountType;
    return { ...row, accountType };
  });
}
