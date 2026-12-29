import { z } from 'zod';
import type { ChartAccountImportRow } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartsOfAccountsImportData';
import type { ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartsOfAccountsImportConstants';
import { canParentChartAccountImportLevel } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartAccountImportHierarchy';

export const ChartAccountImportLevels = ['MAJOR', 'SUB1', 'SUB2', 'SUB3', 'SPECIFIC'] as const;
export const ChartAccountImportTypes = ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'] as const;
export const ChartAccountImportNatures = ['DEBIT', 'CREDIT'] as const;
const required = (label: string, max: number) => z.string().trim().min(1, `${label} is required.`).max(max, `${label} must be ${max} characters or less.`);
const optional = (max: number) => z.string().trim().max(max, `Must be ${max} characters or less.`);
const yesNo = z.string().trim().regex(/^(yes|no|true|false|1|0)$/i, 'Enter Yes or No.');
const schema = z.object({
  accountTitle: required('Account Title', 250),
  sourceAccountCode: required('Account Code', 20),
  accountLevel: z.string().trim().toUpperCase().pipe(z.enum(ChartAccountImportLevels)),
  parentAccount: z.string().trim(),
  accountType: z.string().trim().toUpperCase().pipe(z.enum(ChartAccountImportTypes)),
  normalBalance: z.string().trim().toUpperCase().pipe(z.enum(ChartAccountImportNatures)),
  statementSection: required('Statement Section', 250).refine((value) => ['Balance Sheet', 'Income Statement'].includes(value), 'Use Balance Sheet or Income Statement.'),
  description: optional(500),
  reportAlias: optional(250),
  status: z.string().trim().regex(/^(active|inactive)$/i, 'Use Active or Inactive.'),
  isPostingAccount: yesNo,
  showInReports: yesNo,
});

export type ChartAccountImportErrors = Partial<Record<ChartAccountImportField, string>>;
export type ChartAccountImportResolvedRow = { parentRowIndex: number | null; errors: ChartAccountImportErrors };
const key = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();

export function validateChartAccountImportRows(rows: ChartAccountImportRow[], excludedRows: ReadonlySet<number> = new Set()): ChartAccountImportResolvedRow[] {
  const reviews = rows.map((row, index) => {
    if (excludedRows.has(index)) return { parentRowIndex: null, errors: {} };
    const errors: ChartAccountImportErrors = {};
    const parsed = schema.safeParse(row);
    if (!parsed.success) parsed.error.issues.forEach((issue) => {
      const field = issue.path[0] as ChartAccountImportField;
      errors[field] ??= field === 'accountLevel' ? 'Select a valid account level.' : field === 'accountType' ? 'Select a valid account type.' : field === 'normalBalance' ? 'Select Debit or Credit.' : issue.message;
    });
    const level = row.accountLevel.trim().toUpperCase();
    const levelIsValid = ChartAccountImportLevels.includes(level as (typeof ChartAccountImportLevels)[number]);
    const parent = key(row.parentAccount);
    let parentRowIndex: number | null = null;
    if (level === 'MAJOR') {
      if (parent) errors.parentAccount = 'Major accounts must not have a parent.';
    } else if (levelIsValid && !parent) {
      errors.parentAccount = 'Parent Account is required.';
    } else if (levelIsValid) {
      const earlierRows = rows.slice(0, index).map((candidate, candidateIndex) => ({ candidate, candidateIndex })).filter(({ candidateIndex }) => !excludedRows.has(candidateIndex));
      const priorByCode = earlierRows.filter(({ candidate }) => candidate.sourceAccountCode && key(candidate.sourceAccountCode) === parent);
      const priorRows = priorByCode.length ? priorByCode : earlierRows.filter(({ candidate }) => key(candidate.accountTitle) === parent);
      if (priorRows.length !== 1) errors.parentAccount = priorRows.length ? 'Parent is ambiguous; use a unique earlier uploaded title or source code.' : 'Parent must appear in an earlier uploaded row.';
      else {
        const { candidate, candidateIndex } = priorRows[0];
        if (candidate.status.toLowerCase() !== 'active') errors.parentAccount = 'Parent row must be active.';
        else if (candidate.accountType.trim().toUpperCase() !== row.accountType.trim().toUpperCase()) errors.parentAccount = 'Parent Account must have the same Account Type.';
        else if (!canParentChartAccountImportLevel(candidate.accountLevel.trim().toUpperCase(), level)) errors.parentAccount = 'Account Level is not allowed under this parent.';
        else parentRowIndex = candidateIndex;
      }
    }
    if (!errors.accountTitle && rows.slice(0, index).some((candidate, candidateIndex) => !excludedRows.has(candidateIndex) && key(candidate.accountTitle) === key(row.accountTitle) && key(candidate.parentAccount) === parent)) errors.accountTitle = 'Duplicate account title under this parent in the file.';
    if (row.sourceAccountCode && rows.slice(0, index).some((candidate, candidateIndex) => !excludedRows.has(candidateIndex) && key(candidate.sourceAccountCode) === key(row.sourceAccountCode))) errors.sourceAccountCode = 'Account Code must be unique in the file.';
    if (level !== 'SPECIFIC' && /^(yes|true|1)$/i.test(row.isPostingAccount.trim())) errors.isPostingAccount = 'Only Specific accounts can be posting accounts.';
    const isCashInBank = key(parentRowIndex !== null ? rows[parentRowIndex].accountTitle : '') === 'cash in bank';
    if (isCashInBank) {
      if (row.accountType.trim().toUpperCase() !== 'ASSET') errors.accountType = 'Cash in Bank accounts must be Asset.';
      if (row.normalBalance.trim().toUpperCase() !== 'DEBIT') errors.normalBalance = 'Cash in Bank accounts must have Debit nature.';
      if (!/^(yes|true|1)$/i.test(row.isPostingAccount.trim())) errors.isPostingAccount = 'Cash in Bank accounts must be posting accounts.';
    }
    return { parentRowIndex, errors };
  });
  return reviews.reduce<ChartAccountImportResolvedRow[]>((result, review) => {
    if (review.parentRowIndex === null || !Object.keys(result[review.parentRowIndex].errors).length) return [...result, review];
    return [...result, { ...review, errors: { ...review.errors, parentAccount: 'Parent row needs correction before this account can be imported.' } }];
  }, []);
}
