import { EmptyAccountFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsDefaults";
import { accountToFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsMappers";
import type {
  AccountLevel,
  AccountType,
  ChartAccount,
  ChartAccountFormValues,
  NormalBalance,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

export function getAvailableAccountLevels(accounts: ChartAccount[], parentAccountId: string | null): AccountLevel[] {
  if (!parentAccountId) {
    return ["SPECIFIC"];
  }

  const parentAccount = findAccountById(accounts, parentAccountId);

  switch (parentAccount?.accountLevel) {
    case "MAJOR":
      return ["SUB1"];
    case "SUB1":
      return ["SUB2", "SPECIFIC"];
    case "SUB2":
      return ["SUB3", "SPECIFIC"];
    case "SUB3":
      return ["SPECIFIC"];
    default:
      return ["SPECIFIC"];
  }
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

/**
 * Restoring an "Add under <parent>" draft keeps the placement prefilled from the parent (parent, type, level, nature,
 * section, generated code). An older draft could hold a cleared parent, which stalled the generated code.
 */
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
