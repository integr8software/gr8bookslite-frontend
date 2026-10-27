import type {
  BankDetails,
  ChartAccountFormValues,
} from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";

export const EmptyBankDetails: BankDetails = {
  bankName: "",
  bankAccountNumber: "",
  branch: "",
  currency: "PHP",
  currencyExchangeRate: "",
  accountType: "Checking",
};

export const EmptyAccountFormValues: ChartAccountFormValues = {
  accountNumber: "",
  accountName: "",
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
  isBankLinked: false,
  bankDetails: EmptyBankDetails,
};
