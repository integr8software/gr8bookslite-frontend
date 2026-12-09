"use client";
import type { ReactNode } from "react";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker";

// `fallback` renders when the receipt is not part of a Cash Advance process.
// Sales and billing chains use the shared ReceiptWorkflowTracker as that fallback.
export function AcknowledgementReceiptProcessTracker({ documentId, receiptNo, copiedSources, fallback }: { documentId?: string; receiptNo: string; copiedSources?: CashAdvanceProcessSource[]; fallback?: ReactNode }) {
  return <CashAdvanceProcessTracker documentType="AR" documentId={documentId} documentNo={receiptNo} copiedSources={copiedSources} fallback={fallback} />;
}
