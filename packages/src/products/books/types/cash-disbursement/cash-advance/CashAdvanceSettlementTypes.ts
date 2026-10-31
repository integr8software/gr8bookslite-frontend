export type LiquidationStatus =
  "DRAFT" | "FOR_REVIEW" | "FOR_APPROVAL" | "RETURNED_FOR_CORRECTION" | "APPROVED" | "POSTED" | "REJECTED" | "REVERSED";
export type SettlementPurpose = "ADVANCE_RELEASE" | "REIMBURSEMENT" | "REFUND";
export type CashAdvanceLiquidationProgress = "Not Started" | "For Liquidation" | "Partially Liquidated" | "For Settlement" | "Fully Liquidated";
export type CashAdvanceFinancialStatus = "Open" | "Liquidated" | "Closed" | "Cancelled" | "Reconciliation Required";
export type SettlementSummary = {
  currencyCode: string;
  requestStatus: string;
  classificationWarning: string | null;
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
  >;
  batches: Array<{
    id: string;
    status: LiquidationStatus;
    isFinal: boolean;
    canApprove: boolean;
    amount: string;
    remarks: string | null;
    lines: Array<{
      id: string;
      accountId: string;
      amount: string;
      entrySide: "DEBIT" | "CREDIT";
      particulars: string | null;
      evidenceRef: string | null;
    }>;
  }>;
  documents: Array<{
    id: string;
    type: "CV" | "DV" | "AR" | "CR" | "OR";
    documentId: string;
    number: string | null;
    purpose: SettlementPurpose;
    amount: string;
    status: string;
    effective: boolean;
  }>;
};
