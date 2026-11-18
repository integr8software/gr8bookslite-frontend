"use client";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function AcknowledgementReceiptProcessTracker({ documentId, receiptNo, copiedSources }: { documentId?: string; receiptNo: string; copiedSources?: CashAdvanceProcessSource[] }) {
  return <CashAdvanceProcessTracker documentType="AR" documentId={documentId} documentNo={receiptNo} copiedSources={copiedSources} fallback={documentId ? <ModuleTransactionTracker currentStep="AR" steps={[{ code: "AR", label: "Acknowledgement Receipt", documentNo: receiptNo, href: `${AcknowledgementReceiptHref}/view/${documentId}` }]} /> : undefined} />;
}
