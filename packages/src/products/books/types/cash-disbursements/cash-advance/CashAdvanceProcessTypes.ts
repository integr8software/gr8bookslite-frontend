import type { ReactNode } from "react";
export type CashAdvanceProcessDocumentType = "CV" | "DV" | "JV" | "AR" | "CR" | "OR";
export type CashAdvanceProcessRole = "ADVANCE_RELEASE" | "LIQUIDATION" | "REFUND" | "REIMBURSEMENT";
export type CashAdvanceProcessSource = { id: string; no?: string; role: CashAdvanceProcessRole };
export type CashAdvanceProcessTrackerProps = {
  documentType: CashAdvanceProcessDocumentType;
  documentId?: string;
  documentNo: string;
  copiedSources?: CashAdvanceProcessSource[];
  fallback?: ReactNode;
  // Liquidation JV preview outcome shown before settlement documents exist.
  pendingOutcome?: "For Refund" | "For Reimbursement" | null;
};
