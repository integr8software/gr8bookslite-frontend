"use client";

import type { ReactNode } from "react";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceProcessTracker";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

// `fallback` renders when the receipt is not part of a Cash Advance process.
// Sales and billing chains use the shared ReceiptWorkflowTracker as that fallback.
export function CollectionReceiptProcessTracker({ documentId, receiptNo, copiedSources, fallback }: { documentId?: string; receiptNo: string; copiedSources?: CashAdvanceProcessSource[]; fallback?: ReactNode }) {
  return <CashAdvanceProcessTracker documentType="CR" documentId={documentId} documentNo={receiptNo} copiedSources={copiedSources} fallback={fallback ?? (documentId ? <ModuleTransactionTracker currentStep="CR" steps={[{ code: "CR", label: "Collection Receipt", documentNo: receiptNo, href: `${CollectionReceiptHref}/view/${documentId}` }]} /> : undefined)} />;
}
