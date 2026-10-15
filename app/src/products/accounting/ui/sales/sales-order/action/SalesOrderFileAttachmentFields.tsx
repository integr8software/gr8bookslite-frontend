import type { TransactionAttachment } from "@/app/src/products/accounting/types/transaction-setup/TransactionAttachmentTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

export function SalesOrderFileAttachmentFields({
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
      inputId="sales-order-attachments"
      inputName="sales-order-attachments"
      isReadonly={isReadonly}
      compact
      uploadTitle="Attach Sales Order Files"
      onAttachmentsChange={onAttachmentsChange}
    />
  );
}
