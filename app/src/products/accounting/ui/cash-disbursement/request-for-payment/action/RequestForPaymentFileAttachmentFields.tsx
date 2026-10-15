import type { RequestForPaymentActionPageState } from "@/app/src/products/accounting/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

export function RequestForPaymentFileAttachmentFields({ page }: { page: RequestForPaymentActionPageState }) {
  return (
    <TransactionFileAttachmentFields compact
      inputId="request-for-payment-attachments"
      inputName="requestForPaymentAttachments"
      uploadTitle="Upload Request for Payment Documents"
      enableOcr
      moduleCode="RFP"
      attachments={page.values.attachments}
      isReadonly={page.isReadonly}
      onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
    />
  );
}
