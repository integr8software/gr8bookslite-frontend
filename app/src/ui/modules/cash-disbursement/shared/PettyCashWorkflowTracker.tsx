import Link from "next/link";
import { CashVoucherAddLink } from "@/app/src/constants/modules/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { PettyCashReplenishmentAddLink, getPettyCashReplenishmentViewLink } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { getPettyCashVoucherViewLink } from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { ModuleTransactionTracker } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionTracker";

type WorkflowDocument = { id?: string; no?: string };

export function PettyCashWorkflowTracker({
  currentStep,
  pcv,
  pcr,
  canCreateReplenishment = false,
  canCreatePayment = false,
  paymentNo,
}: {
  currentStep: "PCV" | "PCR" | "DV" | "CV";
  pcv?: WorkflowDocument;
  pcr?: WorkflowDocument;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  paymentNo?: string;
}) {
  const pcrSource = pcv?.id ? new URLSearchParams({ sourcePcvId: pcv.id, ...(pcv.no ? { sourcePcvNo: pcv.no } : {}) }) : null;
  const paymentSource = pcr?.id ? new URLSearchParams({ sourcePcrId: pcr.id, ...(pcr.no ? { sourcePcrNo: pcr.no } : {}) }) : null;
  const pcrAddHref = pcrSource ? `${PettyCashReplenishmentAddLink}?${pcrSource}` : undefined;
  const dvAddHref = paymentSource ? `${DisbursementVoucherAddLink}?${paymentSource}` : undefined;
  const cvAddHref = paymentSource ? `${CashVoucherAddLink}?${paymentSource}` : undefined;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : "DV/CV";

  return (
    <div className="grid gap-2">
      <ModuleTransactionTracker
        label="Petty cash workflow"
        currentStep={currentStep}
        steps={[
          { code: "PCV", label: "Petty Cash Voucher", documentNo: pcv?.no, href: currentStep !== "PCV" && pcv?.id ? getPettyCashVoucherViewLink(pcv.id) : undefined },
          { code: "PCR", label: "Petty Cash Replenishment", documentNo: pcr?.no, href: currentStep !== "PCR" && pcr?.id ? getPettyCashReplenishmentViewLink(pcr.id) : undefined },
          { code: paymentStep, label: paymentStep === "DV" ? "Disbursement Voucher" : paymentStep === "CV" ? "Cash Voucher" : "Disbursement / Cash Voucher", documentNo: paymentNo },
        ]}
      />
      {canCreateReplenishment && pcrAddHref ? (
        <div className="flex justify-end">
          <Link href={pcrAddHref} className="rounded-md border border-skyblue px-3 py-1.5 text-sm font-semibold text-darknavy hover:bg-skyblue/10">
            Create replenishment from this PCV
          </Link>
        </div>
      ) : null}
      {canCreatePayment && (dvAddHref || cvAddHref) ? (
        <div className="flex flex-wrap justify-end gap-2">
          {dvAddHref ? <Link href={dvAddHref} className="rounded-md border border-skyblue px-3 py-1.5 text-sm font-semibold text-darknavy hover:bg-skyblue/10">Create Disbursement Voucher</Link> : null}
          {cvAddHref ? <Link href={cvAddHref} className="rounded-md border border-skyblue px-3 py-1.5 text-sm font-semibold text-darknavy hover:bg-skyblue/10">Create Cash Voucher</Link> : null}
        </div>
      ) : null}
    </div>
  );
}
