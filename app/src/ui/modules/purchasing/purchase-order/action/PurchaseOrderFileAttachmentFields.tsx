import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";
import { TransactionFileAttachmentFields } from "@/app/src/ui/shared/transaction-setup/TransactionFileAttachmentFields";

export type PurchaseOrderFileAttachmentFieldsProps = {
  attachments?: TransactionAttachment[];
  inputName?: string;
  isReadonly: boolean;
  uploadTitle?: string;
  compact?: boolean;
  onAttachmentsChange: (attachments: TransactionAttachment[]) => void;
  onOcrApply?: (attachments: TransactionAttachment[]) => void;
};

export function PurchaseOrderFileAttachmentFields({
  attachments = [],
  inputName = "purchaseOrderAttachments",
  isReadonly,
  uploadTitle = "Attach Purchase Order Files",
  compact = false,
  onAttachmentsChange,
  onOcrApply,
}: PurchaseOrderFileAttachmentFieldsProps) {
  return (
    <TransactionFileAttachmentFields
      attachments={attachments}
      inputId="purchase-order-file-attachments"
      inputName={inputName}
      isReadonly={isReadonly}
      compact={compact}
      uploadTitle={uploadTitle}
      enableOcr={true}
      moduleCode="PO"
      onAttachmentsChange={onAttachmentsChange}
      onOcrApply={onOcrApply}
    />
  );
}
