import type { ChartAccountFormValues } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

export const EmptyAccountFormValues: ChartAccountFormValues = {
  accountNumber: "",
  accountTitle: "",
  accountLevel: "SPECIFIC",
  parentId: null,
  accountType: "",
  statementGroup: "Balance Sheet",
  statementSection: "",
  reportAlias: "",
  normalBalance: "",
  description: "",
  status: "Active",
  showInReports: true,
  isPostingAccount: true,
};
