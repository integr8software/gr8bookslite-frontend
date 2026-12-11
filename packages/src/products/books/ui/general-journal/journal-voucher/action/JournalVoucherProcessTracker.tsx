"use client";

import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { CashAdvanceProcessTracker, type CashAdvanceSettlementOption } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceProcessTracker";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

/** Shown only when the JV continues a process (Cash Advance source or a copied CV/DV); a standalone JV has no tracker. */
export function JournalVoucherProcessTracker({ documentId, voucherNo, paymentSource, copiedSources, pendingOutcome, settlementOptions }: { documentId?: string; voucherNo: string; paymentSource?: { kind: "CV" | "DV"; id: string; no: string }; copiedSources?: CashAdvanceProcessSource[]; pendingOutcome?: "For Refund" | "For Reimbursement" | null; settlementOptions?: CashAdvanceSettlementOption[] }) {
  return <CashAdvanceProcessTracker documentType="JV" documentId={documentId} documentNo={voucherNo} copiedSources={copiedSources} pendingOutcome={pendingOutcome} settlementOptions={settlementOptions} fallback={paymentSource ? <ModuleTransactionTracker
    label="Journal voucher workflow"
    currentStep="JV"
    steps={[
      {
        code: paymentSource.kind,
        label: paymentSource.kind === "CV" ? "Cash Voucher" : "Disbursement Voucher",
        documentNo: paymentSource.no,
        href: paymentSource.kind === "CV" ? getCashVoucherViewLink(paymentSource.id) : getDisbursementVoucherViewLink(paymentSource.id),
      },
      { code: "JV", label: "Journal Voucher", documentNo: voucherNo, href: documentId ? `${JournalVoucherHref}/view/${documentId}` : undefined },
    ]}
  /> : null} />;
}
