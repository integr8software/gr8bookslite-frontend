"use client";

import { useRouter } from "next/navigation";
import { CashVoucherAddLink, getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink, getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

type WorkflowDocument = { id?: string; no?: string };

export function CashAdvanceWorkflowTracker({
  currentStep, cashAdvance, payment, journalVoucher, canCreatePayment = false, canCreateJournal = false, onCreatePayment, onCreateJournal,
}: {
  currentStep: "CA" | "CV" | "DV" | "JV";
  cashAdvance?: WorkflowDocument;
  payment?: WorkflowDocument & { kind: "CV" | "DV" };
  journalVoucher?: WorkflowDocument;
  canCreatePayment?: boolean;
  canCreateJournal?: boolean;
  onCreatePayment?: (kind: "CV" | "DV") => void;
  onCreateJournal?: () => void;
}) {
  const router = useRouter();
  const paymentKind = currentStep === "CV" || currentStep === "DV" ? currentStep : payment?.kind ?? "DV/CV";
  const sourceCaQuery = cashAdvance?.no ? new URLSearchParams({ sourceCaNo: cashAdvance.no }) : null;
  const paymentHref = payment?.id
    ? payment.kind === "CV" ? getCashVoucherViewLink(payment.id) : getDisbursementVoucherViewLink(payment.id)
    : undefined;
  const sourceVoucherQuery = payment?.id && payment.no
    ? new URLSearchParams({ sourceVoucherKind: payment.kind, sourceVoucherId: payment.id, sourceVoucherNo: payment.no })
    : null;

  return (
      <ModuleTransactionTracker
        label="Cash advance workflow"
        currentStep={currentStep}
        onStepClick={(canCreatePayment && onCreatePayment) || (canCreateJournal && onCreateJournal) ? (step) => {
          if (step.code === "JV" && canCreateJournal && onCreateJournal && !journalVoucher?.id) onCreateJournal();
          else if ((step.code === "DV" || step.code === "CV") && canCreatePayment && onCreatePayment && !payment?.id) onCreatePayment(step.code);
          else if (step.href) router.push(step.href);
        } : undefined}
        steps={[
          { code: "CA", label: "Cash Advance", documentNo: cashAdvance?.no, href: currentStep !== "CA" && cashAdvance?.id ? getCashAdvanceViewLink(cashAdvance.id) : undefined },
          ...(paymentKind === "DV/CV" ? [
            { code: "DV", label: "Disbursement Voucher", href: currentStep === "CA" && canCreatePayment ? `${DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}` : undefined },
            { code: "CV", label: "Cash Voucher", href: currentStep === "CA" && canCreatePayment ? `${CashVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}` : undefined, alternativeToPrevious: true },
          ] : [
            { code: paymentKind, label: paymentKind === "DV" ? "Disbursement Voucher" : "Cash Voucher", documentNo: payment?.no, href: currentStep !== paymentKind ? paymentHref : undefined },
          ]),
          { code: "JV", label: "Journal Voucher", documentNo: journalVoucher?.no, href: currentStep !== "JV" && journalVoucher?.id ? `${JournalVoucherHref}/view/${journalVoucher.id}` : canCreateJournal && onCreateJournal ? `${JournalVoucherHref}/add` : canCreateJournal && sourceVoucherQuery ? `${JournalVoucherHref}/add?${sourceVoucherQuery}` : undefined },
        ]}
      />
  );
}
