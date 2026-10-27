export type LiquidationStatus =
  "DRAFT" | "FOR_REVIEW" | "FOR_APPROVAL" | "RETURNED_FOR_CORRECTION" | "APPROVED" | "POSTED" | "REJECTED" | "REVERSED";
export type SettlementPurpose = "ADVANCE_RELEASE" | "REIMBURSEMENT" | "REFUND";
export type SettlementSummary = {
  requestStatus: string;
  classificationWarning: string | null;
  historicalWarning: string | null;
  releaseStatus: string;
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
    type: "CV" | "DV" | "AR";
    documentId: string;
    number: string | null;
    purpose: SettlementPurpose;
    amount: string;
    status: string;
    effective: boolean;
  }>;
};
