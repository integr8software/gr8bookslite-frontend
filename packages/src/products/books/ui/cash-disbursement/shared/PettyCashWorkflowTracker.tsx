"use client";

import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { CashVoucherAddLink, getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { PettyCashReplenishmentAddLink, getPettyCashReplenishmentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { ModuleTransactionTracker, type ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

type WorkflowDocument = { id?: string; no?: string };

export function PettyCashWorkflowTracker({
  currentStep,
  pcv,
  pcr,
  canCreateReplenishment = false,
  canCreatePayment = false,
  paymentNo,
  payment,
  journalEntryNo,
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
  journalEntryNo?: string | null;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const pcrSource = pcv?.id ? new URLSearchParams({ sourcePcvId: pcv.id, ...(pcv.no ? { sourcePcvNo: pcv.no } : {}) }) : null;
  const paymentSource = pcr?.id ? new URLSearchParams({ sourcePcrId: pcr.id, ...(pcr.no ? { sourcePcrNo: pcr.no } : {}) }) : null;
  const pcrAddHref = pcrSource ? `${PettyCashReplenishmentAddLink}?${pcrSource}` : undefined;
  const dvAddHref = paymentSource ? `${DisbursementVoucherAddLink}?${paymentSource}` : undefined;
  const cvAddHref = paymentSource ? `${CashVoucherAddLink}?${paymentSource}` : undefined;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : payment?.kind ?? "DV/CV";
  const paymentHref = payment?.id
    ? payment.kind === "CV" ? getCashVoucherViewLink(payment.id) : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment ? dvAddHref ?? DisbursementVoucherAddLink : undefined;

  return (
      <ModuleTransactionTracker
        label="Petty cash workflow"
        currentStep={currentStep}
        onStepClick={onStepClick || onCreatePayment ? (step) => {
          if ((step.code === "DV" || step.code === "CV") && canCreatePayment && !payment?.id && onCreatePayment) {
            onCreatePayment(step.code);
            return;
          }
          onStepClick?.(step);
        } : undefined}
        steps={[
          { code: "PCV", label: "Petty Cash Voucher", documentNo: pcv?.no, href: currentStep !== "PCV" && pcv?.id ? getPettyCashVoucherViewLink(pcv.id) : undefined },
          { code: "PCR", label: "Petty Cash Replenishment", documentNo: pcr?.no, href: currentStep !== "PCR" && pcr?.id ? getPettyCashReplenishmentViewLink(pcr.id) : canCreateReplenishment ? pcrAddHref ?? PettyCashReplenishmentAddLink : undefined },
          ...(paymentStep === "DV/CV" ? [
            { code: "DV", label: "Disbursement Voucher", href: canCreatePayment ? dvAddHref ?? DisbursementVoucherAddLink : undefined },
            { code: "CV", label: "Cash Voucher", href: canCreatePayment ? cvAddHref ?? CashVoucherAddLink : undefined, alternativeToPrevious: true },
          ] : [
            { code: paymentStep, label: paymentStep === "DV" ? "Disbursement Voucher" : "Cash Voucher", documentNo: payment?.no ?? paymentNo, href: paymentHref },
          ]),
          ...(journalEntryNo && paymentHref ? [{ code: "JE", label: "Journal Entry via CV/DV", documentNo: `JE No. ${journalEntryNo}`, href: paymentHref }] : []),
        ]}
      />
  );
}
