"use client";
import type { CashAdvanceProcessState } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceVoucherSummaryTypes";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceProcessTracker";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function CashVoucherProcessTracker({ documentId, voucherNo, copiedSources, tracker, onCreateJournal }: { documentId?: string; voucherNo: string; copiedSources?: CashAdvanceProcessSource[]; tracker?: CashAdvanceProcessState; onCreateJournal?: () => void }) {
  return <CashAdvanceProcessTracker tracker={tracker} documentType="CV" documentId={documentId} documentNo={voucherNo} copiedSources={copiedSources} onCreateJournal={onCreateJournal} fallback={documentId ? <ModuleTransactionTracker currentStep="CV" steps={[{ code: "CV", label: "Cash Voucher", documentNo: voucherNo, href: getCashVoucherViewLink(documentId) }]} /> : undefined} />;
}
