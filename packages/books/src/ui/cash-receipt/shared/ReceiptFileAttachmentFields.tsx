import type { TransactionAttachment } from "@gr8books/books/types/transaction-setup/TransactionAttachmentTypes";
import { TransactionFileAttachmentFields } from "@gr8books/books/ui/transactions/forms/TransactionFileAttachmentFields";

export type ReceiptAttachment = TransactionAttachment;

type ReceiptFileAttachmentFieldsProps = {
  attachments?: ReceiptAttachment[];
  inputId?: string;
  inputName?: string;
  isReadonly: boolean;
  compact?: boolean;
  enableOcr?: boolean;
  moduleCode?: string;
  onAttachmentsChange: (attachments: ReceiptAttachment[]) => void;
  onOcrApply?: (attachments: ReceiptAttachment[]) => void;
  uploadTitle?: string;
};

export function ReceiptFileAttachmentFields({
  attachments = [],
  inputId = "receipt-file-attachments",
  inputName = "receiptAttachments",
  isReadonly,
  compact = false,
  enableOcr = false,
  moduleCode,
  onAttachmentsChange,
  onOcrApply,
  uploadTitle = "Upload Receipt Documents",
}: ReceiptFileAttachmentFieldsProps) {
  return (
    <TransactionFileAttachmentFields
      attachments={attachments}
      inputId={inputId}
      inputName={inputName}
      isReadonly={isReadonly}
      compact={compact}
      enableOcr={enableOcr}
      moduleCode={moduleCode}
      uploadTitle={uploadTitle}
      onAttachmentsChange={onAttachmentsChange}
      onOcrApply={onOcrApply}
    />
  );
}
