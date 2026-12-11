import { z } from 'zod';
import type { ChartAccount } from '@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes';
import type { ChartAccountImportRow } from '@gr8books/frontend/products/books/data/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportData';
import type { ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportConstants';

export const ChartAccountImportLevels = ['MAJOR', 'SUB1', 'SUB2', 'SUB3', 'SPECIFIC'] as const;
export const ChartAccountImportTypes = ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'] as const;
export const ChartAccountImportNatures = ['DEBIT', 'CREDIT'] as const;
const nextLevels: Record<string, string[]> = { MAJOR: ['SUB1'], SUB1: ['SUB2', 'SPECIFIC'], SUB2: ['SUB3', 'SPECIFIC'], SUB3: ['SPECIFIC'], SPECIFIC: [] };
const required = (label: string, max: number) => z.string().trim().min(1, `${label} is required.`).max(max, `${label} must be ${max} characters or less.`);
const optional = (max: number) => z.string().trim().max(max, `Must be ${max} characters or less.`);
const yesNo = z.string().trim().regex(/^(yes|no|true|false|1|0)$/i, 'Enter Yes or No.');
const schema = z.object({
  accountName: required('Account Name', 250),
  sourceAccountCode: optional(50),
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
  bankName: optional(100),
  bankAccountNumber: optional(100),
  bankAccountType: optional(50).refine((value) => !value || ['Checking', 'Savings', 'Current', 'Time Deposit', 'Credit Card'].includes(value), 'Select a valid bank account type.'),
  currency: optional(10),
  branch: optional(100),
  currencyExchangeRate: z.string().trim().refine((value) => !value || (Number.isFinite(Number(value)) && Number(value) >= 0), 'Enter a nonnegative exchange rate.'),
});

export type ChartAccountImportErrors = Partial<Record<ChartAccountImportField, string>>;
export type ChartAccountImportResolvedRow = { parentId: string | null; parentRowIndex: number | null; errors: ChartAccountImportErrors };
const key = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
const allAccounts = (accounts: ChartAccount[]): ChartAccount[] => accounts.flatMap((account) => [account, ...allAccounts(account.children ?? [])]);

export function validateChartAccountImportRows(rows: ChartAccountImportRow[], accounts: ChartAccount[], excludedRows: ReadonlySet<number> = new Set()): ChartAccountImportResolvedRow[] {
  const existing = allAccounts(accounts);
  const byCode = new Map(existing.map((account) => [key(account.accountNumber), account]));
  const byTitle = new Map<string, ChartAccount[]>();
  existing.forEach((account) => byTitle.set(key(account.accountName), [...(byTitle.get(key(account.accountName)) ?? []), account]));
  return rows.map((row, index) => {
    if (excludedRows.has(index)) return { parentId: null, parentRowIndex: null, errors: {} };
    const errors: ChartAccountImportErrors = {};
    const parsed = schema.safeParse(row);
    if (!parsed.success) parsed.error.issues.forEach((issue) => {
      const field = issue.path[0] as ChartAccountImportField;
      errors[field] ??= field === 'accountLevel' ? 'Select a valid account level.' : field === 'accountType' ? 'Select a valid account type.' : field === 'normalBalance' ? 'Select Debit or Credit.' : issue.message;
    });
    const level = row.accountLevel.trim().toUpperCase();
    const levelIsValid = ChartAccountImportLevels.includes(level as (typeof ChartAccountImportLevels)[number]);
    const parent = key(row.parentAccount);
    let parentId: string | null = null;
    let parentRowIndex: number | null = null;
    if (level === 'MAJOR') {
      if (parent) errors.parentAccount = 'Major accounts must not have a parent.';
    } else if (levelIsValid && !parent) {
      errors.parentAccount = 'Parent Account is required.';
    } else if (levelIsValid) {
      const earlierRows = rows.slice(0, index).map((candidate, candidateIndex) => ({ candidate, candidateIndex })).filter(({ candidateIndex }) => !excludedRows.has(candidateIndex));
      const priorByCode = earlierRows.filter(({ candidate }) => candidate.sourceAccountCode && key(candidate.sourceAccountCode) === parent);
      const matchedByCode = byCode.get(parent);
      const matches = priorByCode.length ? [] : matchedByCode ? [matchedByCode] : (byTitle.get(parent) ?? []);
      const priorRows = priorByCode.length ? priorByCode : matchedByCode ? [] : earlierRows.filter(({ candidate }) => key(candidate.accountName) === parent);
      if (matches.length + priorRows.length !== 1) errors.parentAccount = matches.length + priorRows.length ? 'Parent is ambiguous; use an existing account code or a unique earlier row title.' : 'Parent must exist or appear in an earlier row.';
      else if (matches[0]) {
        if (matches[0].status !== 'Active') errors.parentAccount = 'Parent account must be active.';
        else if (!nextLevels[matches[0].accountLevel].includes(level)) errors.parentAccount = 'Account Level is not allowed under this parent.';
        else parentId = matches[0].id;
      } else {
        const { candidate, candidateIndex } = priorRows[0];
        if (candidate.status.toLowerCase() !== 'active') errors.parentAccount = 'Parent row must be active.';
        else if (!nextLevels[candidate.accountLevel.trim().toUpperCase()]?.includes(level)) errors.parentAccount = 'Account Level is not allowed under this parent.';
        else parentRowIndex = candidateIndex;
      }
    }
    if (!errors.accountName && rows.slice(0, index).some((candidate, candidateIndex) => !excludedRows.has(candidateIndex) && key(candidate.accountName) === key(row.accountName) && key(candidate.parentAccount) === parent)) errors.accountName = 'Duplicate account title under this parent in the file.';
    if (row.sourceAccountCode && rows.slice(0, index).some((candidate, candidateIndex) => !excludedRows.has(candidateIndex) && key(candidate.sourceAccountCode) === key(row.sourceAccountCode))) errors.sourceAccountCode = 'Source Account Code must be unique in the file.';
    if (!errors.accountName && existing.some((account) => key(account.accountName) === key(row.accountName) && account.parentId === parentId && parentRowIndex === null)) errors.accountName = 'Account title already exists under this parent.';
    if (level !== 'SPECIFIC' && /^(yes|true|1)$/i.test(row.isPostingAccount.trim())) errors.isPostingAccount = 'Only Specific accounts can be posting accounts.';
    const bankValues = [row.bankName, row.bankAccountNumber, row.bankAccountType, row.branch, row.currencyExchangeRate];
    const hasBankInput = bankValues.some((value) => value.trim()) || Boolean(row.currency.trim() && row.currency.trim().toUpperCase() !== 'PHP');
    const parentAccount = parentId ? existing.find((account) => account.id === parentId) : undefined;
    const isCashInBank = key(parentAccount?.accountName ?? (parentRowIndex !== null ? rows[parentRowIndex].accountName : '')) === 'cash in bank';
    if (hasBankInput && !isCashInBank) errors.bankName = 'Bank details are only supported under Cash in Bank.';
    if (isCashInBank) {
      if (row.accountType.trim().toUpperCase() !== 'ASSET') errors.accountType = 'Cash in Bank accounts must be Asset.';
      if (row.normalBalance.trim().toUpperCase() !== 'DEBIT') errors.normalBalance = 'Cash in Bank accounts must have Debit nature.';
      if (!/^(yes|true|1)$/i.test(row.isPostingAccount.trim())) errors.isPostingAccount = 'Cash in Bank accounts must be posting accounts.';
    }
    if (hasBankInput || isCashInBank) {
      if (level !== 'SPECIFIC') errors.bankName = 'Bank details require a Specific account.';
      if (!row.bankName.trim()) errors.bankName = 'Bank Name is required when bank details are provided.';
      if (!row.bankAccountNumber.trim()) errors.bankAccountNumber = 'Bank Account Number is required.';
      if (!row.bankAccountType.trim()) errors.bankAccountType = 'Bank Account Type is required.';
      if (!row.currency.trim()) errors.currency = 'Currency is required.';
    }
    return { parentId, parentRowIndex, errors };
  });
}
