import type { RequestForPaymentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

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
