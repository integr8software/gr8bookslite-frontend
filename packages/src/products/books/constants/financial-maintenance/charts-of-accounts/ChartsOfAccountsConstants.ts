import type { SortingState, VisibilityState } from "@tanstack/react-table";
import type {
  AccountLevel,
  AccountStatus,
  AccountType,
  BankDetailsKey,
  ChartsOfAccountsFormTab,
  ChartsOfAccountsNav,
  ChartsOfAccountsTableColumnKey,
  FlattenedChartAccount,
  NormalBalance,
} from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import { BankMasterfileCashInBankAccountTitle } from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const ChartsOfAccountsHref = getModuleRoute("COA");
export const ChartsOfAccountsAccountNamePlaceholder = `${BankMasterfileCashInBankAccountTitle} - Bank Name`;

export const ChartsOfAccountsAccountTitleSeparators = ["-", "/", "&"] as const;

export const ChartsOfAccountsPageSize = 50;
export const ChartsOfAccountsAllFilterValue = "All";
export const SpecificAccountLevel: AccountLevel = "SPECIFIC";

export const AccountLevels: AccountLevel[] = ["MAJOR", "SUB1", "SUB2", "SUB3", "SPECIFIC"];

export const AccountLevelLabels: Record<AccountLevel, string> = {
  MAJOR: "Major Account",
  SUB1: "Sub Account 1",
  SUB2: "Sub Account 2",
  SUB3: "Sub Account 3",
  SPECIFIC: "Specific Account",
};

export const AccountTypes: AccountType[] = ["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"];

export const AccountTypeLabels: Record<AccountType, string> = {
  ASSET: "Asset",
  LIABILITY: "Liabilities",
  EQUITY: "Equity",
  REVENUE: "Revenue",
  EXPENSE: "Expenses",
};

export const AccountStatuses = {
  Active: "Active",
  Inactive: "Inactive",
} as const satisfies Record<string, AccountStatus>;

export const AccountStatusOptions = [
  AccountStatuses.Active,
  AccountStatuses.Inactive,
] as const satisfies readonly AccountStatus[];

export const NormalBalances: NormalBalance[] = ["DEBIT", "CREDIT"];

export const NormalBalanceLabels: Record<NormalBalance, string> = {
  DEBIT: "Debit",
  CREDIT: "Credit",
};

export const StatementSections = ["Balance Sheet", "Income Statement"];

export const ChartsOfAccountsNavs = [
  "All Accounts",
  "Balance Sheet",
  "Income Statement",
  "Cash Flow",
] as const satisfies ChartsOfAccountsNav[];

export const ChartsOfAccountsDrawerTabs: ChartsOfAccountsFormTab[] = ["Account Information", "Bank Details"];

export const ChartsOfAccountsBankFields: Array<{
  label: string;
  key: BankDetailsKey;
  type?: string;
}> = [
  { label: "Bank Name", key: "bankName" },
  { label: "Bank Account Number", key: "bankAccountNumber" },
  { label: "Branch", key: "branch" },
  { label: "Currency", key: "currency" },
  { label: "Currency Exchange Rate", key: "currencyExchangeRate", type: "number" },
  { label: "Account Type", key: "accountType" },
];

export const ChartsOfAccountsRequiredBankFields: BankDetailsKey[] = ["bankName", "bankAccountNumber", "accountType", "currency"];

export const ChartsOfAccountsTableColumns: Array<{
  label: string;
  key?: ChartsOfAccountsTableColumnKey;
  className?: string;
  size: number;
  sortable?: boolean;
}> = [
  { label: "Account Code", key: "accountNumber", className: "text-left", size: 150 },
  { label: "Account Name", key: "accountName", className: "text-left", size: 450 },
  { label: "Parent", key: "parentPath", className: "text-left", size: 320 },
  { label: "Account Type", key: "accountType", className: "text-center", size: 140 },
  { label: "Account Level", key: "accountLevel", className: "text-center", size: 140 },
  { label: "Statement Section", key: "statementSection", className: "text-center", size: 160 },
  { label: "Account Nature", key: "normalBalance", className: "text-center", size: 150 },
  { label: "Report Alias", key: "reportAlias", className: "text-center", size: 200 },
  { label: "Created By", key: "createdBy", className: "text-left", size: 160 },
  { label: "Date Created", key: "createdAt", className: "text-left", size: 180 },
  { label: "Updated By", key: "updatedBy", className: "text-left", size: 160 },
  { label: "Date Modified", key: "updatedAt", className: "text-left", size: 180 },
  { label: "Status", key: "status", className: "text-center", size: 110 },
  { label: "Actions", className: "text-center", size: 120 },
];

export const ChartsOfAccountsTablePreferencesStorageKey = "gr8booksneo:charts-of-accounts:table-preferences";
export const ChartsOfAccountsTablePreferencesModuleKey = "maintenance:charts-of-accounts";
export const ChartsOfAccountsDefaultColumnOrder = ChartsOfAccountsTableColumns.filter((column) => column.key !== "parentPath").map(
  (column) => column.key ?? "actions",
);
export const ChartsOfAccountsDefaultColumnVisibility: VisibilityState = {
  accountLevel: false,
  reportAlias: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const ChartsOfAccountsDefaultSorting: SortingState = [];

export const ChartsOfAccountsExportColumns: ModuleTableExportColumn<FlattenedChartAccount>[] = [
  {
    header: "Account Code",
    id: "accountNumber",
    value: (row) => row.account.accountNumber,
  },
  {
    header: "Parent Account Code",
    id: "parentAccountNumber",
    value: (row) => row.parentAccountNumber,
  },
  { header: "Parent", id: "parent", value: (row) => row.parentPath },
  {
    header: "Account Name",
    id: "accountName",
    value: (row) => row.account.accountName,
  },
  {
    header: "Account Level",
    id: "accountLevel",
    value: (row) => AccountLevelLabels[row.account.accountLevel],
  },
  {
    header: "Account Type",
    id: "accountType",
    value: (row) => AccountTypeLabels[row.account.accountType],
  },
  {
    header: "Statement Section",
    id: "statementSection",
    value: (row) => row.account.statementSection,
  },
  {
    header: "Account Nature",
    id: "normalBalance",
    value: (row) => NormalBalanceLabels[row.account.normalBalance],
  },
  {
    header: "Description",
    id: "description",
    value: (row) => row.account.description,
  },
  { header: "Created By", id: "createdBy", value: (row) => row.account.createdBy },
  { header: "Date Created", id: "createdAt", value: (row) => row.account.createdAt },
  { header: "Updated By", id: "updatedBy", value: (row) => row.account.updatedBy },
  { header: "Date Modified", id: "updatedAt", value: (row) => row.account.updatedAt },
  { header: "Status", id: "status", value: (row) => row.account.status },
  {
    header: "Posting Account",
    id: "isPostingAccount",
    value: (row) => (row.account.isPostingAccount ? "Yes" : "No"),
  },
];

export const AccountTypeBadgeVariants: Record<AccountType, "blue" | "green" | "gray" | "amber" | "violet" | "rose"> = {
  ASSET: "blue",
  LIABILITY: "amber",
  EQUITY: "violet",
  REVENUE: "green",
  EXPENSE: "rose",
};

export const BadgeVariantClasses = {
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  gray: "bg-slate-100 text-slate-600 ring-slate-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
} as const;
