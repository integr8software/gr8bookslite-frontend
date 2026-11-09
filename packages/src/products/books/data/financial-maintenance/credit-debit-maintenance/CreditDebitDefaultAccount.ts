import { getModuleChartAccounts } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { CreditDebitMaintenanceRecord, CreditDebitMemoKind } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";

export function getMemoDefaultAccount(kind: CreditDebitMemoKind, memoType: string, records?: CreditDebitMaintenanceRecord[]): { accountCode?: string; accountTitle?: string } {
  const accountName = records?.find((record) => record.memoKind === kind && record.status === "Active" && record.memoType === memoType)?.defaultAccount.trim();
  const account = accountName
    ? getModuleChartAccounts().find((item) => item.accountName.toLowerCase() === accountName.toLowerCase() || item.accountNumber === accountName)
    : undefined;
  return account
    ? { accountCode: account.accountNumber, accountTitle: account.accountName }
    : accountName ? { accountCode: "", accountTitle: accountName } : {};
}
