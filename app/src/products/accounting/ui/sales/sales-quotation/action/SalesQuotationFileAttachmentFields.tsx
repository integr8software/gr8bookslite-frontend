import type { TransactionAttachment } from "@/app/src/products/accounting/types/transaction-setup/TransactionAttachmentTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

export function SalesQuotationFileAttachmentFields({
  attachments,
  isReadonly,
  onAttachmentsChange,
}: {
  attachments: TransactionAttachment[];
  isReadonly: boolean;
  onAttachmentsChange: (attachments: TransactionAttachment[]) => void;
}) {
  return (
    <TransactionFileAttachmentFields
      attachments={attachments}
      inputId="sales-quotation-attachments"
      inputName="sales-quotation-attachments"
      isReadonly={isReadonly}
      compact
      uploadTitle="Attach Sales Quotation Files"
      onAttachmentsChange={onAttachmentsChange}
    />
  );
}
