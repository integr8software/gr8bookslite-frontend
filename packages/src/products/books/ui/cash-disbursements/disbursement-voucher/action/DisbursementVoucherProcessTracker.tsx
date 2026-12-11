"use client";
import type { CashAdvanceProcessState } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceVoucherSummaryTypes";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceProcessTracker";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function DisbursementVoucherProcessTracker({ documentId, voucherNo, copiedSources, tracker, onCreateJournal }: { documentId?: string; voucherNo: string; copiedSources?: CashAdvanceProcessSource[]; tracker?: CashAdvanceProcessState; onCreateJournal?: () => void }) {
  return <CashAdvanceProcessTracker tracker={tracker} documentType="DV" documentId={documentId} documentNo={voucherNo} copiedSources={copiedSources} onCreateJournal={onCreateJournal} fallback={documentId ? <ModuleTransactionTracker currentStep="DV" steps={[{ code: "DV", label: "Disbursement Voucher", documentNo: voucherNo, href: getDisbursementVoucherViewLink(documentId) }]} /> : undefined} />;
}
