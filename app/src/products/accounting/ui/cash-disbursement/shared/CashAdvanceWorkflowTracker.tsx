"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getCashVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink, getDisbursementVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getCashAdvanceViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { JournalVoucherHref } from "@/app/src/products/accounting/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { ModuleTransactionTracker } from "@/app/src/products/accounting/ui/transaction-screen/ModuleTransactionTracker";

type WorkflowDocument = { id?: string; no?: string };

export function CashAdvanceWorkflowTracker({
  currentStep, cashAdvance, payment, journalVoucher, canCreatePayment = false, canCreateJournal = false, onCreatePayment,
}: {
  currentStep: "CA" | "CV" | "DV" | "JV";
  cashAdvance?: WorkflowDocument;
  payment?: WorkflowDocument & { kind: "CV" | "DV" };
  journalVoucher?: WorkflowDocument;
  canCreatePayment?: boolean;
  canCreateJournal?: boolean;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const [showPaymentChoices, setShowPaymentChoices] = useState(false);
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
    <div className="grid gap-2">
      <ModuleTransactionTracker
        label="Cash advance workflow"
        currentStep={currentStep}
        onStepClick={canCreatePayment && onCreatePayment ? (step) => {
          if (step.code === "DV/CV") setShowPaymentChoices(true);
          else if (step.href) router.push(step.href);
        } : undefined}
        steps={[
          { code: "CA", label: "Cash Advance", documentNo: cashAdvance?.no, href: currentStep !== "CA" && cashAdvance?.id ? getCashAdvanceViewLink(cashAdvance.id) : undefined },
          { code: paymentKind, label: paymentKind === "CV" ? "Cash Voucher" : paymentKind === "DV" ? "Disbursement Voucher" : "Disbursement / Cash Voucher", documentNo: payment?.no, href: currentStep === "CA" && canCreatePayment ? `${DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}` : currentStep !== paymentKind ? paymentHref : undefined },
          { code: "JV", label: "Journal Voucher", documentNo: journalVoucher?.no, href: currentStep !== "JV" && journalVoucher?.id ? `${JournalVoucherHref}/view/${journalVoucher.id}` : canCreateJournal && sourceVoucherQuery ? `${JournalVoucherHref}/add?${sourceVoucherQuery}` : undefined },
        ]}
      />
      {canCreatePayment && onCreatePayment && showPaymentChoices ? (
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => onCreatePayment("DV")} className="rounded-md border border-skyblue px-3 py-1.5 text-sm font-semibold text-darknavy hover:bg-skyblue/10">Continue to Disbursement Voucher</button>
          <button type="button" onClick={() => onCreatePayment("CV")} className="rounded-md border border-skyblue px-3 py-1.5 text-sm font-semibold text-darknavy hover:bg-skyblue/10">Continue to Cash Voucher</button>
        </div>
      ) : null}
    </div>
  );
}
