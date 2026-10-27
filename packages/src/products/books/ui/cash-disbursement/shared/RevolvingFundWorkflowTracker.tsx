"use client";

import { CashVoucherAddLink, getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink, getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { RevolvingFundReplenishmentAddLink, getRevolvingFundReplenishmentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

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
  const replenishmentSource = rf?.id ? new URLSearchParams({ sourceRfId: rf.id, ...(rf.no ? { sourceRfNo: rf.no } : {}) }) : null;
  const paymentSource = rfr?.id ? new URLSearchParams({ sourceRfrId: rfr.id, ...(rfr.no ? { sourceRfrNo: rfr.no } : {}) }) : null;
  const replenishmentAddHref = replenishmentSource ? `${RevolvingFundReplenishmentAddLink}?${replenishmentSource}` : RevolvingFundReplenishmentAddLink;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : payment?.kind ?? "DV/CV";
  const paymentHref = payment?.id
    ? payment.kind === "CV" ? getCashVoucherViewLink(payment.id) : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined;

  return (
      <ModuleTransactionTracker
        label="Revolving fund workflow"
        currentStep={currentStep}
        onStepClick={onStepClick || onCreatePayment ? (step) => {
          if ((step.code === "DV" || step.code === "CV") && canCreatePayment && !payment?.id && onCreatePayment) {
            onCreatePayment(step.code);
            return;
          }
          onStepClick?.(step);
        } : undefined}
        steps={[
          { code: "RF", label: "Revolving Fund", documentNo: rf?.no, href: currentStep !== "RF" && rf?.id ? getRevolvingFundViewLink(rf.id) : undefined },
          { code: "RFR", label: "Revolving Fund Replenishment", documentNo: rfr?.no, href: currentStep !== "RFR" && rfr?.id ? getRevolvingFundReplenishmentViewLink(rfr.id) : canCreateReplenishment ? replenishmentAddHref : undefined },
          ...(paymentStep === "DV/CV" ? [
            { code: "DV", label: "Disbursement Voucher", href: canCreatePayment ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined },
            { code: "CV", label: "Cash Voucher", href: canCreatePayment ? `${CashVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined, alternativeToPrevious: true },
          ] : [
            { code: paymentStep, label: paymentStep === "DV" ? "Disbursement Voucher" : "Cash Voucher", documentNo: payment?.no ?? paymentNo, href: paymentHref },
          ]),
        ]}
      />
  );
}
