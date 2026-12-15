"use client";
import type { ReactNode } from "react";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceProcessTracker";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

// `fallback` renders when the receipt is not part of a Cash Advance process.
export function AcknowledgementReceiptProcessTracker({ documentId, receiptNo, copiedSources, fallback }: { documentId?: string; receiptNo: string; copiedSources?: CashAdvanceProcessSource[]; fallback?: ReactNode }) {
  return <CashAdvanceProcessTracker documentType="AR" documentId={documentId} documentNo={receiptNo} copiedSources={copiedSources} fallback={fallback ?? (documentId ? <ModuleTransactionTracker currentStep="AR" steps={[{ code: "AR", label: "Acknowledgement Receipt", documentNo: receiptNo, href: `${AcknowledgementReceiptHref}/view/${documentId}` }]} /> : undefined)} />;
}
