"use client";
import type { CashAdvanceProcessState } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceVoucherSummaryTypes";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";
import { CashAdvanceProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceProcessTracker";

// Renders nothing when the voucher is not part of a Cash Advance process.
export function DisbursementVoucherProcessTracker({ documentId, voucherNo, copiedSources, tracker, onCreateJournal }: { documentId?: string; voucherNo: string; copiedSources?: CashAdvanceProcessSource[]; tracker?: CashAdvanceProcessState; onCreateJournal?: () => void }) {
  return <CashAdvanceProcessTracker tracker={tracker} documentType="DV" documentId={documentId} documentNo={voucherNo} copiedSources={copiedSources} onCreateJournal={onCreateJournal} />;
}
