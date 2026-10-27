import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

export function BeginningBalanceUploaderFileAttachmentFields({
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
      inputId="beginning-balance-attachments"
      inputName="beginning-balance-attachments"
      isReadonly={isReadonly}
      uploadTitle="Upload Beginning Balance Supporting Schedules"
      onAttachmentsChange={onAttachmentsChange}
    />
  );
}
