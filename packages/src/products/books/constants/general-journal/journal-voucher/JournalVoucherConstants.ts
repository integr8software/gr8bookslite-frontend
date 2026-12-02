import type { SortingState, VisibilityState } from "@tanstack/react-table";
import type {
  JournalVoucherLineColumnId,
  JournalVoucherStatus,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

export const JournalVoucherHref = "/books/general-journal/journal-voucher";

export const JournalVoucherTablePaginationStorageKey = "general-journal.journal-voucher";

export const JournalVoucherTotalsPreferencesStorageKey = "journal-voucher:visible-totals:v2";

export const JournalVoucherTotalsRowOptions = [
  "Subtotal (Gross Amount)",
  "Net of Value Added Tax",
  "Input Value Added Tax",
  "Output Value Added Tax",
  "Value Added Tax",
  "Less: Creditable Withholding Tax",
  "Less: Expanded Withholding Tax",
  "Less: Final Withholding Tax",
  "Less: Withholding Tax",
  "Refund Outstanding",
] as const;

export const JournalVoucherTableColumns = [
  {
    key: "transactionNo",
    label: "Voucher No.",
    className: "w-[12rem]",
  },
  {
    key: "documentDate",
    label: "Document Date",
    className: "w-[11rem]",
  },
  {
    key: "totalDebit",
    label: "Amount",
    className: "w-[11rem] text-right",
  },
  {
    key: "currencyType",
    label: "Currency",
    className: "w-[8rem]",
  },
  {
    key: "currencyRate",
    label: "Exchange Rate",
    className: "w-[10rem] text-right",
  },
  {
    key: "remarks",
    label: "Remarks",
    className: "w-[22rem]",
  },
  {
    key: "createdBy",
    label: "Created By",
    className: "w-[12rem]",
  },
  {
    key: "createdAt",
    label: "Date Created",
    className: "w-[12rem]",
  },
  {
    key: "updatedBy",
    label: "Updated By",
    className: "w-[12rem]",
  },
  {
    key: "updatedAt",
    label: "Date Modified",
    className: "w-[12rem]",
  },
  {
    key: "status",
    label: "Status",
    className: "w-[9rem] text-center",
  },
  {
    label: "Actions",
    className: "w-[9rem] text-center",
  },
] as const;

export const JournalVoucherTablePreferencesStorageKey = "gr8booksneo:general-journal-journal-voucher:table-preferences";
export const JournalVoucherTablePreferencesModuleKey = "general-journal:journal-voucher";
export const JournalVoucherDefaultColumnOrder = JournalVoucherTableColumns.map((column) => ("key" in column ? column.key : "actions"));
export const JournalVoucherDefaultColumnVisibility: VisibilityState = {
  currencyType: false,
  currencyRate: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const JournalVoucherDefaultSorting: SortingState = [{ id: "documentDate", desc: true }];

export const JournalVoucherStatusOptions: JournalVoucherStatus[] = ["Posted", "For Approval", "Draft", "Disapproved", "Cancelled"];

export const JournalVoucherStatusFilters = ["all", "Posted", "For Approval", "Draft", "Disapproved", "Cancelled"] as const;

export const JournalVoucherStatusFilterOptions = JournalVoucherStatusFilters.map((status) => ({
  label: status === "all" ? "All" : status,
  value: status,
}));

export function canEditJournalVoucherStatus(status: JournalVoucherStatus) {
  return status === "Draft" || status === "For Approval";
}

export function canApproveJournalVoucherStatus(status: JournalVoucherStatus) {
  return status === "For Approval";
}

export function canDisapproveJournalVoucherStatus(status: JournalVoucherStatus) {
  return status === "For Approval" || status === "Disapproved";
}

export function canCancelJournalVoucherStatus(status: JournalVoucherStatus) {
  return status === "Draft" || status === "For Approval" || status === "Cancelled";
}

export const JournalVoucherCurrencyOptions = ["PHP", "USD", "EUR", "JPY"] as const;

export const JournalVoucherActionCopy = {
  add: {
    title: "Add Journal Voucher",
    description: "Encode the voucher header and balanced debit and credit entries.",
  },
  edit: {
    title: "Edit Journal Voucher",
    description: "Update voucher remarks, currency details, document date, and journal lines.",
  },
  view: {
    title: "View Journal Voucher",
    description: "Review voucher details, entry totals, and posting readiness.",
  },
} as const;

export const JournalVoucherLineColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
  "refNo",
] as const;

export const JournalVoucherProtectedLineColumnIds = new Set<JournalVoucherLineColumnId>(["accountTitle", "debit", "credit"]);

export const JournalVoucherLineDefaultVisibleColumnIds = JournalVoucherLineColumnIds.filter((columnId) => columnId !== "refNo");

export const JournalVoucherLineColumnLabels: Record<JournalVoucherLineColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  particulars: "Particulars",
  partyName: "Party Name",
  debit: "Debit",
  credit: "Credit",
  refNo: "Reference No",
};

export const JournalVoucherLineColumnWidths: Record<JournalVoucherLineColumnId, number> = {
  accountCode: 160,
  accountTitle: 220,
  debit: 105,
  credit: 105,
  refNo: 170,
  partyName: 220,
  particulars: 260,
};

export const JournalVoucherBaseCurrencyCode = "PHP";

export const JournalVoucherInputVatTaxType = "INPUT VAT";
export const JournalVoucherOutputVatTaxType = "OUTPUT VAT";
export const JournalVoucherEwtTaxType = "EWT";
export const JournalVoucherCwtTaxType = "CWT";
export const JournalVoucherFwtTaxType = "FWT";

export const JournalVoucherDefaultStatus = ["ACTIVE"] as const;

export const JournalVoucherLiquidationDetailsTitle = "Liquidation Details";
export const JournalVoucherLiquidationVendorNameLabel = "Vendor Name";
/** Cash Advance liquidation details label the expense column by its Disbursement Type. */
export const JournalVoucherLiquidationDisbursementTypeLabel = "Disbursement Type";

export const JournalVoucherLiquidationSummaryTitle = "Cash Advance Liquidation Summary";

export const JournalVoucherOverLiquidationFormula =
  "Over-Liquidated Amount = (Previously Liquidated + Current Liquidation) - Total CA Released";

export const getJournalVoucherOverLiquidationWarning = (amount: string) =>
  `Liquidation amount exceeds available CA balance by ${amount}. Please reduce the liquidation amount or record the excess under the proper reimbursement/expense workflow.`;

export const getJournalVoucherUnderLiquidationWarning = (amount: string) =>
  `Remaining unliquidated CA of ${amount}. Liquidate the remaining balance or return the unused fund through the Return Fund workflow.`;
