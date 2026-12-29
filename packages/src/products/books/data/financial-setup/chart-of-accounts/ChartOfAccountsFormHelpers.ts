import { EmptyAccountFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsDefaults";
import { accountToFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsMappers";
import type {
  AccountLevel,
  AccountType,
  ChartAccount,
  ChartAccountFormValues,
  NormalBalance,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

export function getAvailableAccountLevels(accounts: ChartAccount[], parentAccountId: string | null, segmentDigits?: Partial<Record<AccountLevel, number>>): AccountLevel[] {
  const available = (levels: AccountLevel[]) => segmentDigits ? levels.filter((level) => level === "MAJOR" || (segmentDigits[level] ?? 0) > 0) : levels;
  if (!parentAccountId) {
    return available(["MAJOR", "SPECIFIC"]);
  }

  const parentAccount = findAccountById(accounts, parentAccountId);

  switch (parentAccount?.accountLevel) {
    case "MAJOR":
      return available(["SUB1", "SUB2", "SUB3", "SPECIFIC"]);
    case "SUB1":
      return available(["SUB2", "SUB3", "SPECIFIC"]);
    case "SUB2":
      return available(["SUB3", "SPECIFIC"]);
    case "SUB3":
      return available(["SPECIFIC"]);
    default:
      return available(["SPECIFIC"]);
  }
}

export function restoreChildAccountDraft(draft: ChartAccountFormValues, current: ChartAccountFormValues): ChartAccountFormValues {
  return {
    ...draft,
    parentId: current.parentId,
    accountType: current.accountType,
    statementGroup: current.statementGroup,
    statementSection: current.statementSection,
    normalBalance: current.normalBalance,
  };
}

export function createSuggestedAccountFormValues(suggestion: {
  parentId: string;
  accountCode: string;
  accountTitle: string;
  accountType: AccountType;
  accountLevel: AccountLevel;
  isPostingAccount: boolean;
  accountNature?: NormalBalance;
}): ChartAccountFormValues {
  const statementSection = suggestion.accountType === "REVENUE" || suggestion.accountType === "EXPENSE" ? "Income Statement" : "Balance Sheet";
  return {
    ...EmptyAccountFormValues,
    accountNumber: suggestion.accountCode,
    accountTitle: suggestion.accountTitle,
    accountType: suggestion.accountType,
    accountLevel: suggestion.accountLevel,
    parentId: suggestion.parentId,
    normalBalance: suggestion.accountNature ?? getStandardNormalBalance(suggestion.accountType),
    statementGroup: statementSection,
    statementSection,
    isPostingAccount: suggestion.isPostingAccount,
  };
}

export function currentAccountLevelOrDefault(
  currentAccountLevel: AccountLevel | "",
  availableAccountLevels: AccountLevel[],
  preferSpecific = false,
) {
  if (preferSpecific && availableAccountLevels.includes("SPECIFIC")) {
    return "SPECIFIC";
  }

  return currentAccountLevel && availableAccountLevels.includes(currentAccountLevel) ? currentAccountLevel : availableAccountLevels[0];
}

export function getStandardNormalBalance(accountType: AccountType | ""): NormalBalance | "" {
  if (!accountType) {
    return "";
  }

  return accountType === "ASSET" || accountType === "EXPENSE" ? "DEBIT" : "CREDIT";
}

export function getStandardStatementSection(accountType: AccountType | "") {
  if (!accountType) {
    return "";
  }

  return accountType === "REVENUE" || accountType === "EXPENSE" ? "Income Statement" : "Balance Sheet";
}

export function getInitialFormValues(account: ChartAccount | null, parentAccount: ChartAccount | null): ChartAccountFormValues {
  const values = account ? accountToFormValues(account) : EmptyAccountFormValues;
  const childAccountLevel = parentAccount
    ? currentAccountLevelOrDefault("", getAvailableAccountLevels([parentAccount], parentAccount.id), true)
    : values.accountLevel;

  return {
    ...values,
    ...(account || !parentAccount
      ? {}
      : {
          accountLevel: childAccountLevel,
          accountType: parentAccount.accountType,
          normalBalance: getStandardNormalBalance(parentAccount.accountType),
          parentId: parentAccount.id,
          statementGroup: parentAccount.statementGroup,
          statementSection: parentAccount.statementSection,
          isPostingAccount: childAccountLevel === "SPECIFIC",
        }),
  };
}

function findAccountById(accounts: ChartAccount[], accountId: string): ChartAccount | null {
  for (const account of accounts) {
    if (account.id === accountId) {
      return account;
    }

    const childAccount = findAccountById(account.children ?? [], accountId);

    if (childAccount) {
      return childAccount;
    }
  }

  return null;
}
