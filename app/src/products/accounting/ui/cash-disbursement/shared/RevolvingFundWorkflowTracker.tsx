"use client";

import { useState } from "react";
import { getCashVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink, getDisbursementVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { RevolvingFundReplenishmentAddLink, getRevolvingFundReplenishmentViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { getRevolvingFundViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@/app/src/products/accounting/ui/transaction-screen/ModuleTransactionTracker";

type WorkflowDocument = { id?: string; no?: string };

export function RevolvingFundWorkflowTracker({
  currentStep, rf, rfr, payment, paymentNo, canCreateReplenishment = false, canCreatePayment = false, onStepClick, onCreatePayment,
}: {
  currentStep: "RF" | "RFR" | "DV" | "CV";
  rf?: WorkflowDocument;
  rfr?: WorkflowDocument;
  payment?: WorkflowDocument & { kind: "CV" | "DV" };
  paymentNo?: string;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const [showPaymentChoices, setShowPaymentChoices] = useState(false);
  const replenishmentSource = rf?.id ? new URLSearchParams({ sourceRfId: rf.id, ...(rf.no ? { sourceRfNo: rf.no } : {}) }) : null;
  const paymentSource = rfr?.id ? new URLSearchParams({ sourceRfrId: rfr.id, ...(rfr.no ? { sourceRfrNo: rfr.no } : {}) }) : null;
  const replenishmentAddHref = replenishmentSource ? `${RevolvingFundReplenishmentAddLink}?${replenishmentSource}` : RevolvingFundReplenishmentAddLink;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : payment?.kind ?? "DV/CV";
  const paymentHref = payment?.id
    ? payment.kind === "CV" ? getCashVoucherViewLink(payment.id) : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined;

  return (
    <div className="grid gap-2">
      <ModuleTransactionTracker
        label="Revolving fund workflow"
        currentStep={currentStep}
        onStepClick={onStepClick ? (step) => {
          if (step.code === "DV/CV" && canCreatePayment) {
            setShowPaymentChoices(true);
            return;
          }
          onStepClick(step);
        } : undefined}
        steps={[
          { code: "RF", label: "Revolving Fund", documentNo: rf?.no, href: currentStep !== "RF" && rf?.id ? getRevolvingFundViewLink(rf.id) : undefined },
          { code: "RFR", label: "Revolving Fund Replenishment", documentNo: rfr?.no, href: currentStep !== "RFR" && rfr?.id ? getRevolvingFundReplenishmentViewLink(rfr.id) : canCreateReplenishment ? replenishmentAddHref : undefined },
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
