"use client";

import { useState } from "react";
import { DisbursementVoucherAddLink } from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getDisbursementVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getCashVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { PettyCashReplenishmentAddLink, getPettyCashReplenishmentViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { getPettyCashVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@/app/src/products/accounting/ui/transaction-screen/ModuleTransactionTracker";

type WorkflowDocument = { id?: string; no?: string };

export function PettyCashWorkflowTracker({
  currentStep,
  pcv,
  pcr,
  canCreateReplenishment = false,
  canCreatePayment = false,
  paymentNo,
  payment,
  onStepClick,
  onCreatePayment,
}: {
  currentStep: "PCV" | "PCR" | "DV" | "CV";
  pcv?: WorkflowDocument;
  pcr?: WorkflowDocument;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  paymentNo?: string;
  payment?: WorkflowDocument & { kind: "CV" | "DV" };
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const [showPaymentChoices, setShowPaymentChoices] = useState(false);
  const pcrSource = pcv?.id ? new URLSearchParams({ sourcePcvId: pcv.id, ...(pcv.no ? { sourcePcvNo: pcv.no } : {}) }) : null;
  const paymentSource = pcr?.id ? new URLSearchParams({ sourcePcrId: pcr.id, ...(pcr.no ? { sourcePcrNo: pcr.no } : {}) }) : null;
  const pcrAddHref = pcrSource ? `${PettyCashReplenishmentAddLink}?${pcrSource}` : undefined;
  const dvAddHref = paymentSource ? `${DisbursementVoucherAddLink}?${paymentSource}` : undefined;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : payment?.kind ?? "DV/CV";
  const paymentHref = payment?.id
    ? payment.kind === "CV" ? getCashVoucherViewLink(payment.id) : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment ? dvAddHref ?? DisbursementVoucherAddLink : undefined;

  return (
    <div className="grid gap-2">
      <ModuleTransactionTracker
        label="Petty cash workflow"
        currentStep={currentStep}
        onStepClick={onStepClick ? (step) => {
          if (step.code === "DV/CV" && canCreatePayment) {
            setShowPaymentChoices(true);
            return;
          }
          onStepClick(step);
        } : undefined}
        steps={[
          { code: "PCV", label: "Petty Cash Voucher", documentNo: pcv?.no, href: currentStep !== "PCV" && pcv?.id ? getPettyCashVoucherViewLink(pcv.id) : undefined },
          { code: "PCR", label: "Petty Cash Replenishment", documentNo: pcr?.no, href: currentStep !== "PCR" && pcr?.id ? getPettyCashReplenishmentViewLink(pcr.id) : canCreateReplenishment ? pcrAddHref ?? PettyCashReplenishmentAddLink : undefined },
          { code: paymentStep, label: paymentStep === "DV" ? "Disbursement Voucher" : paymentStep === "CV" ? "Cash Voucher" : "Disbursement / Cash Voucher", documentNo: payment?.no ?? paymentNo, href: paymentHref },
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
