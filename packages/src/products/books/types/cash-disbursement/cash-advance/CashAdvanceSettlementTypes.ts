export type SettlementPurpose = "ADVANCE_RELEASE" | "REIMBURSEMENT" | "REFUND";
export type CashAdvanceRefundDocumentType = "AR" | "CR" | "OR";
export type CashAdvanceLiquidationProgress = "Not Started" | "For Liquidation" | "Partially Liquidated" | "For Settlement" | "Fully Liquidated";
export type CashAdvanceFinancialStatus = "Open" | "Liquidated" | "Closed" | "Cancelled" | "Reconciliation Required";
export type CashAdvanceReleaseConfirmation = {
  documentType: string;
  documentId: string;
  reason: string;
  confirmedBy: string | null;
  confirmedAt: string;
};

export type SettlementSummary = {
  // Additional fund releases explicitly confirmed as intentional installments.
  releaseConfirmations?: CashAdvanceReleaseConfirmation[];
  approvalAmountEnabled?: boolean;
  id?: string;
  transactionNo?: string;
  documentDate?: string | null;
  currencyCode: string;
  allowMultipleRefundDestinations: boolean;
  /** Snapshot-first settlement policy; false blocks refunds smaller than the remaining balance. */
  allowPartialReturns?: boolean;
  /** Snapshot-first settlement policy; false blocks every reimbursement CV/DV. */
  allowExcessReimbursement?: boolean;
  allowedRefundDocumentTypes: CashAdvanceRefundDocumentType[];
  refundDocumentType: "AR" | "CR" | "OR" | null;
  requestStatus: string;
  classificationWarning: string | null;
  reimbursementWarning?: string | null;
  reimbursementJournalId?: string;
  historicalWarning: string | null;
  releaseStatus: string;
  liquidationProgress: CashAdvanceLiquidationProgress;
  financialStatus: CashAdvanceFinancialStatus;
  settlementStatus: string;
  outcome: "Exact" | "For Reimbursement" | "For Refund" | null;
  lifecycle: string;
  displayStatus: string;
  overdue: boolean;
  canClose: boolean;
  needsReconciliation: boolean;
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canCancel: boolean;
    canCreateCv: boolean;
    canCreateDv: boolean;
    canCreateReimbursementCash?: boolean;
    canCreateReimbursementCheck?: boolean;
    canCreateAr: boolean;
    canCreateCr: boolean;
    canCreateOr: boolean;
  };
  amounts: Record<
    | "requested"
    | "approved"
    | "released"
    | "liquidated"
    | "refunded"
    | "reimbursed"
    | "advanceOutstanding"
    | "reimbursementOutstanding"
    | "releaseCancelled",
    string
  > & { employeePayable?: string; grossLiquidated?: string; liquidationWithholding?: string };
  documents: Array<{
    id: string;
    type: "CV" | "DV" | "AR" | "CR" | "OR";
    documentId: string;
    number: string | null;
    documentDate: string | null;
    purpose: SettlementPurpose;
    amount: string;
    status: string;
    effective: boolean;
    /** Posted CV whose cash, or posted DV some of whose checks, are not released yet: it does not count yet. */
    awaitingCheckRelease?: boolean;
  }>;
  /** Posted release CVs and DVs that wait for their cash or all their checks to be released before the advance counts as released. */
  awaitingCheckReleaseDocuments?: Array<{ type: "CV" | "DV"; documentId: string; number: string | null; documentDate: string | null; status: string; amount: string }>;
  pendingReleaseDocuments: Array<{
    type: "CV" | "DV";
    documentId: string;
    number: string;
    documentDate: string | null;
    status: string;
    amount: string;
  }>;
  journalVouchers: Array<{
    id: string;
    number: string;
    documentDate: string;
    status: string;
    amount: string | null;
    sourceType: "CV" | "DV";
    sourceDocumentId: string;
    sources?: Array<{ type: "CV" | "DV"; documentId: string }>;
  }>;
};

export type CashAdvanceReturnState = "Fully Settled" | "Partially Settled" | "Over-Returned";

/** Cash Advance balance shown on AR/CR/OR receipts that return unused cash: A − B − C − D. */
export type CashAdvanceReturnSummary = {
  cashAdvanceId: string;
  cashAdvanceNo: string;
  employeeName: string;
  cashAdvanceDate: string;
  currencyCode: string;
  /** A */
  released: number;
  /** B */
  liquidated: number;
  /** C — effective refund receipts other than the current one. */
  previouslyReturned: number;
  /** D */
  currentReturn: number;
  remaining: number;
  overReturned: number;
  allowPartialReturns: boolean;
  state: CashAdvanceReturnState;
};
