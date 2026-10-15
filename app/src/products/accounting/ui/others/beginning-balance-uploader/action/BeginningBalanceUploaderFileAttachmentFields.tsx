import type { TransactionAttachment } from "@/app/src/products/accounting/types/transaction-setup/TransactionAttachmentTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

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
