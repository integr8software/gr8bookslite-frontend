import type { TransactionAttachment } from "@/app/src/products/accounting/types/transaction-setup/TransactionAttachmentTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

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
