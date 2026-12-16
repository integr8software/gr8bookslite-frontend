import { EmptyAccountFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsDefaults";
import { accountToFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsMappers";
import { DefaultChartOfAccountsSettings } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsCodeFormat";
import type {
  AccountLevel,
  AccountType,
  ChartAccount,
  ChartAccountFormValues,
  NormalBalance,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

const SubLevels: AccountLevel[] = ["SUB1", "SUB2", "SUB3"];

/**
 * Mirrors the backend (getAllowedChildLevels, decision 2026-12-15): any lower used sub level, so a level may be skipped,
 * and Specific under any sub level. A Major holds Specific only when no sub level is used. A 0-digit level is skipped.
 */
export function getAvailableAccountLevels(
  accounts: ChartAccount[],
  parentAccountId: string | null,
  segmentDigits: Record<AccountLevel, number> = DefaultChartOfAccountsSettings.segmentDigits,
): AccountLevel[] {
  if (!parentAccountId) {
    return ["SPECIFIC"];
  }

  const parentLevel = findAccountById(accounts, parentAccountId)?.accountLevel;
  if (!parentLevel || parentLevel === "SPECIFIC") {
    return ["SPECIFIC"];
  }

  const lower = SubLevels.slice(SubLevels.indexOf(parentLevel) + 1).filter((level) => segmentDigits[level] > 0);
  return parentLevel === "MAJOR" && lower.length > 0 ? lower : [...lower, "SPECIFIC"];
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

export function restoreChildAccountDraft(
  draftValues: ChartAccountFormValues,
  currentValues: ChartAccountFormValues,
): ChartAccountFormValues {
  return {
    ...draftValues,
    accountLevel: currentValues.accountLevel,
    accountNumber: currentValues.accountNumber,
    accountType: currentValues.accountType,
    isPostingAccount: currentValues.isPostingAccount,
    normalBalance: currentValues.normalBalance,
    parentId: currentValues.parentId,
    statementGroup: currentValues.statementGroup,
    statementSection: currentValues.statementSection,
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

/** Form values for an account made in one click from a suggestion (Accounting Setup): standard nature and section for its type. */
export function createSuggestedAccountFormValues(suggestion: {
  parentId: string;
  accountCode: string;
  accountTitle: string;
  accountType: AccountType;
  accountLevel: AccountLevel;
  isPostingAccount: boolean;
}): ChartAccountFormValues {
  const statementSection = getStandardStatementSection(suggestion.accountType);
  return {
    ...EmptyAccountFormValues,
    accountNumber: suggestion.accountCode,
    accountName: suggestion.accountTitle,
    accountLevel: suggestion.accountLevel,
    accountType: suggestion.accountType,
    parentId: suggestion.parentId,
    normalBalance: getStandardNormalBalance(suggestion.accountType),
    statementSection,
    statementGroup: statementSection === "Income Statement" ? "Income Statement" : "Balance Sheet",
    isPostingAccount: suggestion.isPostingAccount,
  };
}
