import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  AccountsPayableVoucherAccountingColumnId,
  AccountsPayableVoucherExpenseColumnId,
  AccountsPayableVoucherPayableType,
  AccountsPayableVoucherStatus,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";

export const AccountsPayableVoucherHref = MODULE_ROUTE_MAP.APV;
export const AccountsPayableVoucherModuleCode = "APV" as const;

export const AccountsPayableVoucherStatuses = {
  Cancelled: "Cancelled",
} as const satisfies Record<string, AccountsPayableVoucherStatus>;

export const AccountsPayableVoucherApiPath = "/accounting/accounts-payable/accounts-payable-voucher";

export const AccountsPayableVoucherTablePaginationStorageKey = "accounts-payable.accounts-payable-voucher";

export const AccountsPayableVoucherTableColumns = [
  {
    key: "transactionNo",
    label: "Voucher No.",
    className: "w-[12.5%]",
  },
  {
    key: "documentDate",
    label: "Document Date",
    className: "w-[12.5%]",
  },
  {
    key: "partyName",
    label: "Party Name",
    className: "w-[12.5%]",
  },
  {
    key: "remarks",
    label: "Remarks",
    className: "w-[12.5%]",
  },
  {
    key: "amount",
    label: "Amount",
    className: "w-[12.5%]",
  },
  {
    key: "currency",
    label: "Currency",
    className: "w-[12.5%]",
  },
  {
    key: "status",
    label: "Status",
    className: "w-[12.5%]",
  },
  {
    label: "Actions",
    className: "w-[12.5%] text-center",
  },
] as const;

export const AccountsPayableVoucherTablePreferencesStorageKey = "gr8booksneo:accounts-payable-voucher:table-preferences";
export const AccountsPayableVoucherTablePreferencesModuleKey = "accounts-payable:accounts-payable-voucher";
export const AccountsPayableVoucherDefaultColumnOrder = AccountsPayableVoucherTableColumns.map((column) =>
  "key" in column ? column.key : "actions",
);
export const AccountsPayableVoucherDefaultColumnVisibility: VisibilityState = {};
export const AccountsPayableVoucherDefaultSorting: SortingState = [{ id: "documentDate", desc: true }];

export const AccountsPayableVoucherStatusOptions: AccountsPayableVoucherStatus[] = [
  "Posted",
  "For Approval",
  "Draft",
  "Disapproved",
  AccountsPayableVoucherStatuses.Cancelled,
  "Closed",
];

export const AccountsPayableVoucherStatusFilters = ["all", ...AccountsPayableVoucherStatusOptions] as const;

export const AccountsPayableVoucherStatusFilterOptions = AccountsPayableVoucherStatusFilters.map((status) => ({
  label: status === "all" ? "All" : status,
  value: status,
}));

export function canEditAccountsPayableVoucherStatus(status: AccountsPayableVoucherStatus) {
  return status === "Draft" || status === "For Approval";
}

export function canApproveAccountsPayableVoucherStatus(status: AccountsPayableVoucherStatus) {
  return status === "For Approval" || status === "Posted";
}

export function canDisapproveAccountsPayableVoucherStatus(status: AccountsPayableVoucherStatus) {
  return status === "For Approval" || status === "Disapproved";
}

export function canCancelAccountsPayableVoucherStatus(status: AccountsPayableVoucherStatus) {
  return status === "Draft" || status === "For Approval" || status === AccountsPayableVoucherStatuses.Cancelled;
}

export const AccountsPayableVoucherBaseCurrencyCode = "PHP";
export const AccountsPayableVoucherPurchaseTransactionType = "Purchases";
export const AccountsPayableVoucherAccountingCreditSide = "credit";
export const AccountsPayableVoucherAccountingDebitSide = "debit";
export const AccountsPayableVoucherEwtTaxLabel = "EWT";
export const AccountsPayableVoucherInputVatTaxLabel = "Input VAT";

export const AccountsPayableVoucherPayableTypeOptions: AccountsPayableVoucherPayableType[] = [
  "Trade Payable",
  "Non-Trade Payable",
  "Employee Payable",
  "Tax Payable",
  "Accrued Payable",
];

export const AccountsPayableVoucherVatTypeOptions = ["VATable", "VAT Exempt", "Zero Rated", "Non-VAT"] as const;

export const AccountsPayableVoucherActionCopy = {
  add: {
    title: "Create New Accounts Payable Voucher",
    description: "Record a supplier payable voucher with expense and accounting entries.",
  },
  edit: {
    title: "Edit Accounts Payable Voucher",
    description: "Update the supplier, payable details, expenses, and accounting entries.",
  },
  view: {
    title: "View Accounts Payable Voucher",
    description: "Review payable voucher header details, expenses, and accounting entries.",
  },
} as const;

export const AccountsPayableVoucherExpenseColumnIds = [
  "particulars",
  "expenseType",
  "amount",
  "netAmount",
  "vat",
  "vatPercent",
  "vatAmount",
  "atcTreatment",
  "atc",
  "atcPercent",
  "atcAmount",
  "totalAmountDue",
  "partyCode",
  "partyName",
  "responsibilityCenter",
  "referenceNo",
] as const;

export const AccountsPayableVoucherExpenseProtectedColumnIds = new Set<AccountsPayableVoucherExpenseColumnId>([
  "particulars",
  "expenseType",
  "amount",
]);

export const AccountsPayableVoucherExpenseDefaultVisibleColumnIds = AccountsPayableVoucherExpenseColumnIds.filter(
  (columnId) => !["vat", "vatPercent", "atc", "partyCode", "partyName", "referenceNo"].includes(columnId),
);

export const AccountsPayableVoucherExpenseReadonlyVisibleColumnIds = AccountsPayableVoucherExpenseDefaultVisibleColumnIds.filter(
  (columnId) => columnId !== "expenseType",
);

export const AccountsPayableVoucherExpenseColumnLabels: Record<AccountsPayableVoucherExpenseColumnId, string> = {
  expenseType: "Account / Allocation",
  particulars: "Particulars",
  amount: "Gross Amount",
  vatAmount: "VAT",
  netAmount: "Net of Value Added Tax",
  atcAmount: "EWT Amount",
  totalAmountDue: "Total Payable",
  partyCode: "Party Code",
  partyName: "Party Name",
  vat: "VAT Type",
  vatPercent: "VAT %",
  atc: "EWT Code",
  atcTreatment: "EWT Treatment",
  atcPercent: "EWT %",
  responsibilityCenter: "Responsibility Center",
  referenceNo: "Reference No",
};

export const AccountsPayableVoucherExpenseColumnWidths: Record<AccountsPayableVoucherExpenseColumnId, number> = {
  expenseType: 265,
  particulars: 320,
  amount: 155,
  vatAmount: 135,
  netAmount: 145,
  atcAmount: 275,
  totalAmountDue: 165,
  partyCode: 150,
  partyName: 260,
  vat: 190,
  vatPercent: 105,
  atc: 210,
  atcTreatment: 120,
  atcPercent: 130,
  responsibilityCenter: 220,
  referenceNo: 180,
};

export const AccountsPayableVoucherAccountingColumnIds: readonly AccountsPayableVoucherAccountingColumnId[] = [
  "partyName",
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
  "refNo",
];

export const AccountsPayableVoucherAccountingProtectedColumnIds = new Set<AccountsPayableVoucherAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
]);

export const AccountsPayableVoucherAccountingDefaultVisibleColumnIds = [
  "partyName",
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
] as const satisfies readonly AccountsPayableVoucherAccountingColumnId[];

export const AccountsPayableVoucherAccountingColumnLabels: Record<AccountsPayableVoucherAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  particulars: "Particulars",
  debit: "Debit",
  credit: "Credit",
  vatType: "VAT Type",
  atcCode: "ATC Code",
  partyCode: "Party Code",
  partyName: "Party Name",
  responsibilityCenter: "Responsibility Center",
  refNo: "Reference No",
};

export const AccountsPayableVoucherAccountingColumnWidths: Record<AccountsPayableVoucherAccountingColumnId, number> = {
  accountCode: 160,
  accountTitle: 220,
  particulars: 260,
  debit: 105,
  credit: 105,
  vatType: 150,
  atcCode: 140,
  partyCode: 150,
  partyName: 220,
  responsibilityCenter: 220,
  refNo: 160,
};

export const AccountsPayableVoucherrefetchOnMount = ["always"] as const;

// AP Voucher Totals rows. Ids double as labels and as keys in saved column settings.
export const AccountsPayableVoucherTotalsRowLabels = {
  invoiceAmount: "Invoice Total",
  vat: "Value Added Tax",
  total: "Total",
  withholding: "Less: Expanded Withholding Tax",
} as const;

export const AccountsPayableVoucherTotalsNetAmountLabel = "Total Payable";

// Bumped when the totals rows changed; old saved settings list ids that no longer exist.
export const AccountsPayableVoucherTotalsCustomizationKey = "accounts-payable-voucher:visible-totals:v4";
