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

/** Mirrors the backend: the next used sub level, and Specific under any sub level. A 0-digit level is skipped. */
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

  const nextSubLevel = SubLevels.slice(SubLevels.indexOf(parentLevel) + 1).find((level) => segmentDigits[level] > 0);
  if (parentLevel === "MAJOR" && nextSubLevel) {
    return [nextSubLevel];
  }

  return nextSubLevel ? [nextSubLevel, "SPECIFIC"] : ["SPECIFIC"];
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
