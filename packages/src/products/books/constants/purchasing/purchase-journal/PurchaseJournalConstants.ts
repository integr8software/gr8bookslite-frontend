import type {
  PurchaseJournalFormMode,
  PurchaseJournalStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";

export const PurchaseJournalHref = "/books/purchasing/purchase-journal";
export const PurchaseJournalModuleCode = "PJ";
export const PurchaseJournalModuleLabel = "Purchase Journal";
export const PurchaseJournalApiPath = "/purchasing/purchase-journal";

export const PurchaseJournalTablePaginationStorageKey = "purchasing.purchase-journal";

export const PurchaseJournalStatusOptions: PurchaseJournalStatus[] = [
  "Draft",
  "For Approval",
  "Posted",
  "Disapproved",
  "Cancelled",
];

export const PurchaseJournalStatusFilterOptions = [
  { label: "All", value: "all" },
  ...PurchaseJournalStatusOptions.map((status) => ({ label: status, value: status })),
] as const;

export const PurchaseJournalCurrencyOptions = ["PHP", "USD", "EUR", "JPY", "SGD"] as const;

export const PurchaseJournalTermsOptions = [
  { label: "COD", days: 0 },
  { label: "Net 7", days: 7 },
  { label: "Net 15", days: 15 },
  { label: "Net 30", days: 30 },
  { label: "Net 45", days: 45 },
  { label: "Net 60", days: 60 },
  { label: "Net 90", days: 90 },
] as const;

export const PurchaseJournalVatTypeOptions = [
  { name: "VATable", value: "VATable" },
  { name: "VAT Exempt", value: "VAT Exempt" },
  { name: "Zero Rated", value: "Zero Rated" },
  { name: "Non-VAT", value: "Non-VAT" },
];

export const PurchaseJournalFormPageCopy: Record<PurchaseJournalFormMode, { title: string; description: string }> = {
  add: {
    title: "New Purchase Journal",
    description: "Record a supplier purchase and its accounting distribution.",
  },
  edit: {
    title: "Edit Purchase Journal",
    description: "Update the purchase journal details and entries.",
  },
  view: {
    title: "Purchase Journal",
    description: "Review the purchase journal details and accounting entries.",
  },
};

export const PurchaseJournalAttachmentMaxFileSizeBytes = 10 * 1024 * 1024;
