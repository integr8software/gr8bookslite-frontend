import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  PcfRfCountPurpose,
  PcfRfCountSheetFormStatus,
  PcfRfCountSheetFundType,
  PcfRfCountSheetRecord,
  PcfRfCountSheetReportDefinition,
  PcfRfCountSheetStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";

export const PcfRfCountSheetModuleCode = "PRCS";
export const PcfRfCountSheetModuleTitle = "PCF/RF Count Sheet";
export const PcfRfCountSheetHref = MODULE_ROUTE_MAP.PRCS;
export const PcfRfCountSheetAddHref = `${PcfRfCountSheetHref}/add`;
export const PcfRfCountSheetPaginationStorageKey = "gr8booksneo:pcf-rf-count-sheet:pagination";
export const PcfRfCountSheetTablePreferencesStorageKey = "gr8booksneo:pcf-rf-count-sheet:table-preferences";
export const PcfRfCountSheetTablePreferencesModuleKey = "cash-disbursements:pcf-rf-count-sheet";
export const PcfRfCountSheetDefaultSorting: SortingState = [{ id: "countDate", desc: true }];

export const PcfRfCountSheetFundTypeLabels: Record<PcfRfCountSheetFundType, string> = {
  PETTY_CASH: "Petty Cash",
  REVOLVING_FUND: "Revolving Fund",
};

/** Customized Reports entries. Each fund type is edited and saved on its own; both start from the same default layout. */
export const PcfRfCountSheetReports: Record<PcfRfCountSheetFundType, PcfRfCountSheetReportDefinition> = {
  PETTY_CASH: { reportId: "cash-disbursement-pcf-count-sheet", layoutCode: "PCCS", label: "Petty Cash Count Sheet" },
  REVOLVING_FUND: { reportId: "cash-disbursement-rf-count-sheet", layoutCode: "RFCS", label: "Revolving Fund Count Sheet" },
};

/** Petty Cash and Revolving Fund sheets are numbered by their own sequences (numbering-only modules). */
export const PcfRfCountSheetNumberingModuleCodes: Record<PcfRfCountSheetFundType, string> = {
  PETTY_CASH: "PCCS",
  REVOLVING_FUND: "RFCS",
};

/** Options of the "New PCF/RF Count Sheet" menu; the choice is passed as ?fundType= to the add page and can be changed until the first save. */
export const PcfRfCountSheetNewOptions: { fundType: PcfRfCountSheetFundType; label: string; description: string }[] = [
  { fundType: "PETTY_CASH", label: "Petty Cash Count Sheet", description: "Count the petty cash fund (PCF) against outstanding PCVs." },
  { fundType: "REVOLVING_FUND", label: "Revolving Fund Count Sheet", description: "Count the revolving fund (RF) against unreplenished RFs." },
];

export const PcfRfCountSheetStatusLabels: Record<PcfRfCountSheetStatus, string> = {
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  APPROVED: "Approved",
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
};

/** Labels for the form, including Open for a sheet that has not been saved yet. */
export const PcfRfCountSheetFormStatusLabels: Record<PcfRfCountSheetFormStatus, string> = {
  OPEN: "Open",
  ...PcfRfCountSheetStatusLabels,
};

/** Only these statuses can be edited; every save re-pulls unreleased checks and outstanding vouchers. */
export const PcfRfCountSheetEditableStatuses: readonly PcfRfCountSheetStatus[] = ["DRAFT", "DISAPPROVED"];

/** Confirmation copy for the view page's status and approval actions. */
export const PcfRfCountSheetActionCopy: Record<
  "recall" | "reopen" | "cancel" | "uncancel" | "approve" | "disapprove",
  { label: string; title: string; description: string; tone: "default" | "danger" }
> = {
  recall: { label: "Recall to Draft", title: "Recall to Draft?", description: "The sheet returns to Draft so it can be edited and submitted again.", tone: "default" },
  reopen: { label: "Reopen as Draft", title: "Reopen as Draft?", description: "The saved sheet returns to Draft so it can be corrected.", tone: "default" },
  cancel: { label: "Cancel Count Sheet", title: "Cancel this count sheet?", description: "A cancelled count sheet stays in history and cannot be edited.", tone: "danger" },
  uncancel: { label: "Uncancel", title: "Uncancel this count sheet?", description: "The sheet returns to Draft so it can be submitted for approval again.", tone: "default" },
  approve: { label: "Approve", title: "Approve this count sheet?", description: "Your approval is recorded with the remarks below.", tone: "default" },
  disapprove: { label: "Disapprove", title: "Disapprove this count sheet?", description: "The preparer can correct and resubmit a disapproved sheet.", tone: "danger" },
};


export const PcfRfCountSheetVoucherLabels: Record<PcfRfCountSheetFundType, { section: string; number: string; total: string; less: string; actual: string; empty: string }> = {
  PETTY_CASH: {
    section: "Outstanding Petty Cash Vouchers",
    number: "PCV No.",
    total: "Total Outstanding PCVs",
    less: "Add: Outstanding PCVs",
    actual: "Total Fund Accounted For",
    empty: "No released PCVs of this fund are waiting for replenishment at the count time.",
  },
  REVOLVING_FUND: {
    section: "Outstanding Revolving Funds",
    number: "RF No.",
    total: "Total Outstanding RFs",
    less: "Add: Outstanding RFs",
    actual: "Total Fund Accounted For",
    empty: "No released RFs of this fund are waiting for replenishment at the count time.",
  },
};

export const PcfRfCountSheetUnreleasedChecksEmptyText =
  "No unreleased checks. Checks appear here when a Posted Disbursement Voucher pays the custodian by check and the check is not yet released.";

/** Used only when the denomination reference cannot be loaded and the sheet has no saved rows. */
export const PcfRfCountSheetFallbackDenominations: { value: number; kind: "BILL" | "COIN"; label: string }[] = [
  { value: 1000, kind: "BILL", label: "PHP 1,000" },
  { value: 500, kind: "BILL", label: "PHP 500" },
  { value: 200, kind: "BILL", label: "PHP 200" },
  { value: 100, kind: "BILL", label: "PHP 100" },
  { value: 50, kind: "BILL", label: "PHP 50" },
  { value: 20, kind: "BILL", label: "PHP 20" },
  { value: 20, kind: "COIN", label: "PHP 20" },
  { value: 10, kind: "COIN", label: "PHP 10" },
  { value: 5, kind: "COIN", label: "PHP 5" },
  { value: 1, kind: "COIN", label: "PHP 1" },
  { value: 0.25, kind: "COIN", label: "25 centavos" },
  { value: 0.1, kind: "COIN", label: "10 centavos" },
  { value: 0.05, kind: "COIN", label: "5 centavos" },
  { value: 0.01, kind: "COIN", label: "1 centavo" },
];

export const PcfRfCountSheetMaxQuantity = 1_000_000;

export const PcfRfCountSheetTableColumns: ColumnDef<PcfRfCountSheetRecord>[] = [
  { accessorKey: "settlementStatus", header: "Settlement", size: 145, meta: { label: "Settlement" } },
  { accessorKey: "sheetNo", header: "Sheet No.", size: 145, meta: { label: "Sheet No." } },
  // Sorts by date, then time (countDate is YYYY-MM-DD and countTime HH:mm, so the text sorts chronologically).
  { id: "countDate", accessorFn: (record) => `${record.countDate} ${record.countTime}`, header: "Date and Time", size: 170, meta: { label: "Date and Time" } },
  { accessorKey: "fundType", header: "Fund Type", size: 125, meta: { label: "Fund Type" } },
  // One custodian can hold several funds, so the list shows which fund was counted.
  { id: "fund", accessorFn: (record) => [record.fundCode, record.fundName].filter(Boolean).join(" - "), header: "Fund", size: 200, meta: { label: "Fund" } },
  { accessorKey: "custodianNameSnapshot", header: "Custodian Name", size: 160, meta: { label: "Custodian Name" } },
  { accessorKey: "responsibilityCenterName", header: "Responsibility Center", size: 180, meta: { label: "Responsibility Center" } },
  { accessorKey: "totalCashOnHand", header: "Cash", size: 115, meta: { label: "Cash", className: "text-right" } },
  { accessorKey: "totalUnreleasedChecks", header: "Unreleased Checks", size: 150, meta: { label: "Unreleased Checks", className: "text-right" } },
  { accessorKey: "totalOutstandingPcvs", header: "Outstanding Vouchers", size: 145, meta: { label: "Outstanding Vouchers", className: "text-right" } },
  { accessorKey: "actualPettyCashOnHand", header: "Actual Fund", size: 130, meta: { label: "Actual Fund", className: "text-right" } },
  { accessorKey: "overShortAmount", header: "Over / (Short)", size: 130, meta: { label: "Over / (Short)", className: "text-right" } },
  { accessorKey: "createdBy", header: "Created By", size: 140, meta: { label: "Created By" } },
  { accessorKey: "createdAt", header: "Date Created", size: 150, meta: { label: "Date Created" } },
  { accessorKey: "updatedBy", header: "Updated By", size: 140, meta: { label: "Updated By" } },
  { accessorKey: "updatedAt", header: "Date Modified", size: 150, meta: { label: "Date Modified" } },
  { accessorKey: "status", header: "Status", size: 105, meta: { label: "Status", className: "text-center" } },
  { id: "actions", header: "Actions", enableHiding: false, enableSorting: false, size: 135, meta: { label: "Actions", className: "text-center" } },
];

export const PcfRfCountSheetMoneyColumns = new Set([
  "totalCashOnHand",
  "totalUnreleasedChecks",
  "totalOutstandingPcvs",
  "actualPettyCashOnHand",
  "overShortAmount",
]);

/** Fixed list column widths (the list has no resizable columns). */
export const PcfRfCountSheetColumnWidths: Record<string, string> = Object.fromEntries(
  PcfRfCountSheetTableColumns.map((column) => [column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""), `${column.size ?? 140}px`]),
);

export const PcfRfCountSheetDefaultColumnOrder = PcfRfCountSheetTableColumns.map((column) =>
  column.id ?? ("accessorKey" in column ? String(column.accessorKey) : ""),
);
/** Default list columns: Sheet No., Date and Time, Fund Type, Fund, Custodian, Actual Fund, Status and Actions. */
export const PcfRfCountSheetDefaultColumnVisibility: Record<string, boolean> = {
  settlementStatus: true,
  sheetNo: true,
  countDate: true,
  fundType: true,
  fund: true,
  custodianNameSnapshot: true,
  responsibilityCenterName: false,
  totalCashOnHand: false,
  totalUnreleasedChecks: false,
  totalOutstandingPcvs: false,
  actualPettyCashOnHand: true,
  overShortAmount: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
  status: true,
  actions: true,
};

/**
 * The list table's initial state. The column picker's Default button calls TanStack's reset functions, which reset to
 * this state; without it, Default would turn every column on (the same as Show All).
 */
export const PcfRfCountSheetInitialTableState = {
  columnOrder: PcfRfCountSheetDefaultColumnOrder,
  columnVisibility: PcfRfCountSheetDefaultColumnVisibility,
};

/** Why a count is made (decision 2026-11-28, round 2). TURNOVER names the incoming custodian; CLOSURE is the final count. */
export const PcfRfCountPurposeOptions = [
  { value: "REGULAR", name: "Regular" },
  { value: "SURPRISE", name: "Surprise Audit" },
  { value: "TURNOVER", name: "Custodian Turnover" },
  { value: "CLOSURE", name: "Fund Closure" },
] as const;
/** The purpose that hands the fund to an incoming custodian. */
export const PcfRfTurnoverCountPurpose = "TURNOVER" satisfies PcfRfCountPurpose;
export const PcfRfSettlementStatusLabels: Record<string, string> = {
  NOT_REQUIRED: "Not Required",
  UNSETTLED: "Unsettled",
  PARTIAL: "Partially Settled",
  SETTLED: "Settled",
};
