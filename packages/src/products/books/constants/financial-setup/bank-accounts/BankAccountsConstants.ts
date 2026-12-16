import type { SortingState, VisibilityState } from "@tanstack/react-table";
import type {
  BankCheckTemplateFormValues,
  BankImportColumnId,
  BankAccounts,
  BankAccountsStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const BankAccountsHref = getModuleRoute("BM");

export const BankAccountsApiPath = "/financial-setup/bank-accounts";

export const BankAccountsParentLabel = "Accounting master data";

export const BankAccountsTitle = "Bank Accounts";

export const BankAccountsCashInBankAccountTitle = "Cash in Bank";

export const BankAccountsDescription = "Maintain company bank accounts and the chart accounts they post to.";

export const BankAccountsDrawerFormId = "bank-accounts-drawer-form";

export const BankCheckTemplateDrawerFormId = "bank-check-template-drawer-form";

export const BankCheckTemplateStorageKey = "gr8booksneo:bank-accounts:check-templates:v1";

export const BankCheckTemplateOrientationOptions = ["Landscape", "Portrait"] as const;

export const BankCheckTemplateInitialValues: BankCheckTemplateFormValues = {
  name: "",
  description: "",
  paperWidth: "8.5",
  paperHeight: "3.5",
  orientation: "Landscape",
  isDefault: false,
};

export const BankAccountsTablePaginationStorageKey = "maintenance:financial-management:bank-accounts";

export const BankAccountsTableColumns = [
  { key: "bankName", label: "Bank Name", className: "w-[16%]" },
  { key: "branch", label: "Branch", className: "w-[16%]" },
  { key: "accountNumber", label: "Account Number", className: "w-[16%]" },
  { key: "accountCode", label: "Account Code", className: "w-[13%]" },
  { key: "accountTitle", label: "Account Title", className: "w-[26%]" },
  { key: "currencyCode", label: "Currency", className: "w-[10%]" },
  { key: "isDefault", label: "Default", className: "w-[10%] text-center" },
  { key: "createdBy", label: "Created By", className: "w-[14%]" },
  { key: "createdAt", label: "Date Created", className: "w-[16%]" },
  { key: "updatedBy", label: "Updated By", className: "w-[14%]" },
  { key: "updatedAt", label: "Date Modified", className: "w-[16%]" },
  { key: "status", label: "Status", className: "w-[11%] text-center" },
  { label: "Action", className: "w-[16%] text-center" },
] as const;

export const BankAccountsTablePreferencesStorageKey = "gr8booksneo:bank-accounts:table-preferences";
export const BankAccountsTablePreferencesModuleKey = "maintenance:bank-accounts";
export const BankAccountsDefaultColumnOrder = BankAccountsTableColumns.map((column) => ("key" in column ? column.key : "actions"));
export const BankAccountsDefaultColumnVisibility: VisibilityState = {
  accountCode: false,
  currencyCode: false,
  createdBy: false,
  createdAt: false,
  isDefault: false,
  updatedBy: false,
  updatedAt: false,
};
export const BankAccountsDefaultSorting: SortingState = [{ id: "bankName", desc: false }];

export const BankAccountsStatuses = {
  Active: "Active",
  Inactive: "Inactive",
} as const satisfies Record<string, BankAccountsStatus>;

export const BankAccountsStatusOptions = [
  BankAccountsStatuses.Active,
  BankAccountsStatuses.Inactive,
] as const satisfies readonly BankAccountsStatus[];

export const BankAccountsDefaultBankSwitchOption = {
  label: "Yes",
  value: true,
} as const;

export const BankAccountsNotDefaultBankSwitchOption = {
  label: "No",
  value: false,
} as const;

export const BankAccountsAccountTypeOptions = ["Checking", "Savings", "Current", "Time Deposit", "Credit Card"] as const;

export const BankAccountsExportColumns: ModuleTableExportColumn<BankAccounts>[] = [
  ...BankAccountsTableColumns.flatMap((column) =>
    "key" in column
      ? [
          {
            header: column.label,
            id: column.key,
            value: column.key,
          },
        ]
      : [],
  ),
];

export const BankAccountsBankNamePlaceholder = "Bank name";

export const BankAccountsActionCopy = {
  add: {
    title: "New Bank Account",
    description: "Create a bank account and select the chart account it posts to.",
  },
  edit: {
    title: "Edit Bank Account",
    description: "Update bank details and the chart account it posts to.",
  },
  view: {
    title: "View Bank Account",
    description: "Review the bank account details before making changes.",
  },
} as const;

export const BankImportTemplateHeaders = [
  "Bank Name",
  "Branch",
  "Account Number",
  "Account Type",
  "Currency",
  "Exchange Rate",
  "Series Start",
  "Series End",
  "Series Digits",
  "Account Code",
  "Status",
] as const;

export const BankImportTemplateSampleRow = [
  BankAccountsBankNamePlaceholder,
  "Main Branch",
  "1234567890",
  "Checking",
  "PHP",
  "1.00",
  "",
  "",
  "",
  "",
  "Active",
] as const;

export const BankImportStatusOptions = ["Active", "Inactive"] as const;

export const BankImportFieldOrder: BankImportColumnId[] = [
  "bankName",
  "branch",
  "accountNumber",
  "accountType",
  "currencyCode",
  "currencyExchangeRate",
  "seriesStart",
  "seriesEnd",
  "seriesDigits",
  "accountCode",
  "status",
];

/** Longest check number a series may print; the backend uses the same limit (decision 2026-12-16). */
export const MaxSeriesDigits = 20;
