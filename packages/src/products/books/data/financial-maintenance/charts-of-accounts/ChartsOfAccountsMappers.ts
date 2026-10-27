import { EmptyBankDetails } from "@gr8books/frontend/products/books/data/financial-maintenance/charts-of-accounts/ChartsOfAccountsDefaults";
import type {
  ChartAccount,
  ChartAccountFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";

export function accountToFormValues(account: ChartAccount): ChartAccountFormValues {
  return {
    accountNumber: account.accountNumber,
    accountName: account.accountName,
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
    isBankLinked: account.isBankLinked,
    bankDetails: account.bankDetails ?? EmptyBankDetails,
  };
}
