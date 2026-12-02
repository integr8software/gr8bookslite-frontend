import type {
  AccountsPayableVoucherAccountingEntry,
  AccountsPayableVoucherExpenseLine,
  AccountsPayableVoucherLookupAccount,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { DisbursementTypeLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";

export function mergeLookupAccountOptions(...groups: Array<Array<AccountsPayableVoucherLookupAccount | null | undefined>>) {
  const mergedAccounts: AccountsPayableVoucherLookupAccount[] = [];
  const seenKeys = new Set<string>();

  groups.forEach((accounts) => {
    accounts.forEach((account) => {
      if (!account) {
        return;
      }

      const keys = getLookupAccountKeys(account);

      if (keys.some((key) => seenKeys.has(key))) {
        return;
      }

      mergedAccounts.push(account);
      keys.forEach((key) => seenKeys.add(key));
    });
  });

  return mergedAccounts;
}

function getLookupAccountKeys(account: AccountsPayableVoucherLookupAccount) {
  return [account.id, account.accountNumber, account.accountName].map((value) => value.trim().toLowerCase()).filter(Boolean);
}

export function createExpenseLineLookupAccount(line: AccountsPayableVoucherExpenseLine): AccountsPayableVoucherLookupAccount | null {
  return createFallbackLookupAccount({
    accountId: line.expenseAccountId,
    accountName: line.expenseType,
    accountNumber: line.expenseAccountCode,
    accountType: "Expenses",
    normalBalance: "Debit",
    statementGroup: "Income Statement",
    statementSection: "Expenses",
  });
}

export function createAccountingEntryLookupAccount(
  entry: AccountsPayableVoucherAccountingEntry,
): AccountsPayableVoucherLookupAccount | null {
  return createFallbackLookupAccount({
    accountId: entry.accountId,
    accountName: entry.accountTitle,
    accountNumber: entry.accountCode,
    accountType: "",
    normalBalance: Number(entry.credit) > 0 ? "Credit" : "Debit",
    statementGroup: "",
    statementSection: "",
  });
}

function createFallbackLookupAccount({
  accountId,
  accountName,
  accountNumber,
  accountType,
  normalBalance,
  statementGroup,
  statementSection,
}: {
  accountId?: string;
  accountName: string;
  accountNumber: string;
  accountType: string;
  normalBalance: "Debit" | "Credit";
  statementGroup: string;
  statementSection: string;
}): AccountsPayableVoucherLookupAccount | null {
  const normalizedAccountId = accountId?.trim() ?? "";
  const normalizedAccountName = accountName.trim();
  const normalizedAccountNumber = accountNumber.trim();

  if (!normalizedAccountName && !normalizedAccountNumber) {
    return null;
  }

  const fallbackId = `fallback:${normalizedAccountNumber || normalizedAccountName}`;
  const normalizedStatementSection = statementSection.trim() || accountType.trim();

  return {
    id: normalizedAccountId || fallbackId,
    accountCategory: normalizedStatementSection || "Detail",
    accountName: normalizedAccountName || normalizedAccountNumber,
    accountNumber: normalizedAccountNumber,
    accountType,
    description: normalizedAccountName || normalizedAccountNumber,
    normalBalance,
    statementGroup,
    statementSection: normalizedStatementSection,
    status: "Active",
  };
}

export function getSelectableLookupAccountId(account: AccountsPayableVoucherLookupAccount | null) {
  const accountId = account?.id.trim() ?? "";

  return accountId && !accountId.startsWith("fallback:") ? accountId : "";
}

export function getLookupAccountEmptyMessage(query: { isError: boolean; isFetching: boolean; isLoading: boolean }, emptyMessage: string) {
  if (query.isLoading || query.isFetching) {
    return "Loading accounts...";
  }

  if (query.isError) {
    return "Could not load accounts.";
  }

  return emptyMessage;
}

const DisbursementTypeLookupIdPrefix = "disbursement-type:";

// Payable Details "Account / Allocation" choices come from Expense/Disbursement Type Maintenance.
// Each option keeps its own id so several types linked to one GL account all stay selectable.
export function createDisbursementTypeLookupAccounts(
  options: DisbursementTypeLookupOption[],
  lines: AccountsPayableVoucherExpenseLine[],
): AccountsPayableVoucherLookupAccount[] {
  const accounts: AccountsPayableVoucherLookupAccount[] = options
    .filter((option) => Boolean(option.chartAccountId))
    .map((option) => ({
      id: `${DisbursementTypeLookupIdPrefix}${option.id}`,
      accountCategory: option.accountType ?? "Detail",
      accountName: option.defaultAccountName,
      accountNumber: option.accountCode ?? "",
      accountType: option.accountType ?? "",
      description: option.accountTitle ?? "",
      normalBalance: "Debit",
      statementGroup: "Income Statement",
      statementSection: option.accountType ?? "",
      status: "Active",
    }));
  const seenNames = new Set(accounts.map((account) => account.accountName.trim().toLowerCase()));

  lines.forEach((line) => {
    const fallback = createExpenseLineLookupAccount(line);
    const nameKey = fallback?.accountName.trim().toLowerCase();

    if (fallback && nameKey && !seenNames.has(nameKey)) {
      accounts.push(fallback);
      seenNames.add(nameKey);
    }
  });

  return accounts;
}

export function getDisbursementTypeLookupChartAccountId(
  account: AccountsPayableVoucherLookupAccount | null,
  options: DisbursementTypeLookupOption[],
) {
  const accountId = account?.id.trim() ?? "";

  if (!accountId.startsWith(DisbursementTypeLookupIdPrefix)) {
    return getSelectableLookupAccountId(account);
  }

  const optionId = accountId.slice(DisbursementTypeLookupIdPrefix.length);
  return options.find((option) => option.id === optionId)?.chartAccountId ?? "";
}
