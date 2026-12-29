import type {
  ChartAccount,
  ChartAccountFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

export function accountToFormValues(account: ChartAccount): ChartAccountFormValues {
  return {
    accountNumber: account.accountNumber,
    accountTitle: account.accountTitle,
    accountLevel: account.accountLevel,
    parentId: account.parentId,
    accountType: account.accountType,
    statementGroup: account.statementGroup,
    statementSection: account.statementSection,
    reportAlias: account.reportAlias,
    normalBalance: account.normalBalance,
    description: account.description,
    status: account.status,
    showInReports: account.showInReports,
    isPostingAccount: account.isPostingAccount,
  };
}
