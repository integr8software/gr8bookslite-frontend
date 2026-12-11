import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";
import type { VisibilityState } from "@tanstack/react-table";
import type {
  BeginningBalanceUploaderActionMode,
  BeginningBalanceUploaderColumn,
  BeginningBalanceUploaderConfirmationAction,
  BeginningBalanceUploaderDetailsTab,
  BeginningBalanceUploaderEntryColumnId,
  BeginningBalanceUploaderField,
  BeginningBalanceUploaderOverviewColumnId,
  BeginningBalanceUploaderStatus,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import type { ModuleTabItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";

export const BeginningBalanceUploaderLink = getModuleRoute("BBU");
export const BeginningBalanceUploaderAddLink = `${BeginningBalanceUploaderLink}/add`;
export const getBeginningBalanceUploaderEditLink = (recordId: string) =>
  `${BeginningBalanceUploaderLink}/edit/${recordId}`;
export const getBeginningBalanceUploaderViewLink = (recordId: string) =>
  `${BeginningBalanceUploaderLink}/view/${recordId}`;

// Backward compatibility alias
export const BeginningBalanceUploaderHref = BeginningBalanceUploaderLink;

export const BeginningBalanceUploaderActionModes = {
  Add: "add",
  Edit: "edit",
  View: "view",
} as const satisfies Record<string, BeginningBalanceUploaderActionMode>;

export const BeginningBalanceUploaderTablePaginationStorageKey =
  "others.beginning-balance-uploader";

export const BeginningBalanceUploaderStatuses = {
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  ForApproval: "For Approval",
  Open: "Open",
  Posted: "Posted",
} as const satisfies Record<string, BeginningBalanceUploaderStatus>;

export const EditableBeginningBalanceUploaderStatuses: readonly BeginningBalanceUploaderStatus[] = [
  BeginningBalanceUploaderStatuses.Draft,
  BeginningBalanceUploaderStatuses.ForApproval,
  BeginningBalanceUploaderStatuses.Open,
];

export function canEditBeginningBalanceUploader(status: BeginningBalanceUploaderStatus) {
  return EditableBeginningBalanceUploaderStatuses.includes(status);
}

export function canApproveBeginningBalanceUploader(status: BeginningBalanceUploaderStatus) {
  return (
    status === BeginningBalanceUploaderStatuses.ForApproval ||
    status === BeginningBalanceUploaderStatuses.Posted
  );
}

export function canDisapproveBeginningBalanceUploader(status: BeginningBalanceUploaderStatus) {
  return (
    status === BeginningBalanceUploaderStatuses.ForApproval ||
    status === BeginningBalanceUploaderStatuses.Disapproved
  );
}

export function canCancelBeginningBalanceUploader(status: BeginningBalanceUploaderStatus) {
  return (
    status === BeginningBalanceUploaderStatuses.Draft ||
    status === BeginningBalanceUploaderStatuses.ForApproval ||
    status === BeginningBalanceUploaderStatuses.Cancelled
  );
}

export const BeginningBalanceUploaderAllStatusFilter = "ALL";

export const BeginningBalanceUploaderStatusOptions: BeginningBalanceUploaderStatus[] = [
  "Posted",
  "For Approval",
  "Draft",
  "Disapproved",
  "Cancelled",
];

export const BeginningBalanceUploaderStatusFilters = [
  BeginningBalanceUploaderAllStatusFilter,
  ...BeginningBalanceUploaderStatusOptions,
] as const;

export const BeginningBalanceUploaderStatusFilterOptions = [
  { label: "All", value: BeginningBalanceUploaderAllStatusFilter },
  { label: "Posted", value: BeginningBalanceUploaderStatuses.Posted },
  { label: "For Approval", value: BeginningBalanceUploaderStatuses.ForApproval },
  { label: "Draft", value: BeginningBalanceUploaderStatuses.Draft },
  { label: "Disapproved", value: BeginningBalanceUploaderStatuses.Disapproved },
  { label: "Cancelled", value: BeginningBalanceUploaderStatuses.Cancelled },
] as const;

export const BeginningBalanceUploaderDetailsTabs: ModuleTabItem<BeginningBalanceUploaderDetailsTab>[] = [
  { id: "details", label: "Beginning Balance Details" },
  { id: "attachments", label: "File Attachments" },
];

export const BeginningBalanceUploaderCurrencyOptions = [
  { label: "PHP - Philippine Peso", name: "Philippine Peso (PHP)", value: "PHP" },
  { label: "USD - US Dollar", name: "US Dollar (USD)", value: "USD" },
  { label: "EUR - Euro", name: "Euro (EUR)", value: "EUR" },
  { label: "JPY - Japanese Yen", name: "Japanese Yen (JPY)", value: "JPY" },
] as const;

export const BeginningBalanceUploaderAccountingColumnIds: readonly BeginningBalanceUploaderEntryColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyCode",
  "partyName",
  "particulars",
  "vatType",
  "atcCode",
  "responsibilityCenter",
  "refNo",
] as const;

export const BeginningBalanceUploaderAccountingProtectedColumnIds = new Set<BeginningBalanceUploaderEntryColumnId>([
  "accountTitle",
  "debit",
  "credit",
]);

export const BeginningBalanceUploaderAccountingDefaultVisibleColumnIds: readonly BeginningBalanceUploaderEntryColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyCode",
  "partyName",
  "particulars",
] as const;

export const BeginningBalanceUploaderAccountingColumnLabels: Record<BeginningBalanceUploaderEntryColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  partyCode: "Party Code",
  partyName: "Party Name",
  particulars: "Particulars",
  vatType: "VAT Type",
  atcCode: "EWT Code",
  responsibilityCenter: "Responsibility Center",
  refNo: "Reference No",
};

export const BeginningBalanceUploaderAccountingColumnWidths: Record<BeginningBalanceUploaderEntryColumnId, number> = {
  accountCode: 160,
  accountTitle: 260,
  debit: 160,
  credit: 160,
  partyCode: 150,
  partyName: 220,
  particulars: 320,
  vatType: 150,
  atcCode: 140,
  responsibilityCenter: 220,
  refNo: 160,
};

// Aliases for compatibility
export const BeginningBalanceUploaderDefaultItemColumnIds = [
  ...BeginningBalanceUploaderAccountingColumnIds,
];
export const BeginningBalanceUploaderProtectedItemColumnIds = [
  ...BeginningBalanceUploaderAccountingProtectedColumnIds,
];
export const BeginningBalanceUploaderDefaultVisibleItemColumnIds = [
  ...BeginningBalanceUploaderAccountingDefaultVisibleColumnIds,
];
export const BeginningBalanceUploaderItemColumnWidths = {
  ...BeginningBalanceUploaderAccountingColumnWidths,
};
export const BeginningBalanceUploaderItemColumnLabels = {
  ...BeginningBalanceUploaderAccountingColumnLabels,
};

export const BeginningBalanceUploaderColumns: BeginningBalanceUploaderColumn[] = [
  { field: "accountCode", label: "Account Code", placeholder: "Auto-filled" },
  { field: "accountTitle", label: "Account Title", placeholder: "Select account title" },
  {
    field: "debit",
    label: "Debit",
    placeholder: "0.00",
    align: "right",
    inputMode: "decimal",
  },
  {
    field: "credit",
    label: "Credit",
    placeholder: "0.00",
    align: "right",
    inputMode: "decimal",
  },
  { field: "partyCode", label: "Party Code", placeholder: "Auto-filled" },
  { field: "partyName", label: "Party Name", placeholder: "Select party name" },
  { field: "particulars", label: "Particulars", placeholder: "Opening balance particulars" },
  { field: "vatType", label: "VAT Type", placeholder: "Select VAT" },
  { field: "atcCode", label: "EWT Code", placeholder: "Select EWT" },
  { field: "responsibilityCenter", label: "Responsibility Center", placeholder: "Select responsibility center" },
  { field: "refNo", label: "Reference No", placeholder: "Reference no." },
];

export const BeginningBalanceUploaderFields = BeginningBalanceUploaderColumns.map((c) => c.field);

export function getBeginningBalanceUploaderColumnIndex(field: BeginningBalanceUploaderField) {
  const targetField = field === "accntCode" ? "accountCode" : field === "accntTitle" ? "accountTitle" : field;
  return BeginningBalanceUploaderColumns.findIndex((column) => column.field === targetField);
}

export const BeginningBalanceUploaderOverviewColumnWidths: Record<BeginningBalanceUploaderOverviewColumnId, number> = {
  ...TransactionOverviewColumnWidths,
  transactionNumber: 190,
  documentDate: 150,
  remarks: 280,
  currencyType: 120,
  amount: 170,
  status: 130,
  actions: TransactionOverviewColumnWidths.actions,
};

export const BeginningBalanceUploaderDefaultOverviewColumnOrder: BeginningBalanceUploaderOverviewColumnId[] = [
  "transactionNumber",
  "documentDate",
  "remarks",
  "amount",
  "currencyType",
  "status",
  "actions",
];

export const BeginningBalanceUploaderDefaultOverviewColumnVisibility: VisibilityState = {
  transactionNumber: true,
  documentDate: true,
  remarks: true,
  currencyType: true,
  amount: true,
  status: true,
  actions: true,
};

export const BeginningBalanceUploaderConfirmationDialogTitles: Record<
  BeginningBalanceUploaderConfirmationAction,
  string
> = {
  save: "Save Beginning Balance Uploader?",
  draft: "Save Beginning Balance Uploader as Draft?",
  approve: "Post Beginning Balance Uploader?",
  cancel: "Cancel Beginning Balance Uploader?",
};

export const BeginningBalanceUploaderConfirmationDialogConfirmLabels: Record<
  BeginningBalanceUploaderConfirmationAction,
  string
> = {
  save: "Save and Submit",
  draft: "Save as Draft",
  approve: "Post",
  cancel: "Cancel Upload",
};

export const BeginningBalanceUploaderPageCopy = {
  title: "Beginning Balance Uploader",
  description: "Prepare, review, and manage opening accounting balances before posting.",
  entriesTitle: "Accounting Entries",
  entriesDescription: "Select accounts and parties, or paste columns and rows copied from Excel.",
} as const;
