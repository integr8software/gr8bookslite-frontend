"use client";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function OfficialReceiptProcessTracker({ documentId, receiptNo, copiedSources }: { documentId?: string; receiptNo: string; copiedSources?: CashAdvanceProcessSource[] }) {
  return <CashAdvanceProcessTracker documentType="OR" documentId={documentId} documentNo={receiptNo} copiedSources={copiedSources} fallback={documentId ? <ModuleTransactionTracker currentStep="OR" steps={[{ code: "OR", label: "Official Receipt", documentNo: receiptNo, href: `${OfficialReceiptHref}/view/${documentId}` }]} /> : undefined} />;
}
