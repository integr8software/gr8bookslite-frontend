import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import { PurchaseRequestAttachmentMaxFileSizeBytes } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

export type PurchaseRequestFileAttachmentFieldsProps = {
  attachments?: TransactionAttachment[];
  inputName?: string;
  isReadonly: boolean;
  compact?: boolean;
  uploadTitle?: string;
  onAttachmentsChange: (attachments: TransactionAttachment[]) => void;
  onOcrApply?: (attachments: TransactionAttachment[]) => void;
};

export function PurchaseRequestFileAttachmentFields({
  attachments = [],
  inputName = "purchaseRequestAttachments",
  isReadonly,
  compact = false,
  uploadTitle = "Attach Purchase Request Files",
  onAttachmentsChange,
  onOcrApply,
}: PurchaseRequestFileAttachmentFieldsProps) {
  return (
    <TransactionFileAttachmentFields
      attachments={attachments}
      inputId="purchase-request-file-attachments"
      inputName={inputName}
      isReadonly={isReadonly}
      compact={compact}
      preserveDataUrl
      maxTotalFileSizeBytes={PurchaseRequestAttachmentMaxFileSizeBytes}
      uploadTitle={uploadTitle}
      enableOcr={true}
      maxFileSizeBytes={PurchaseRequestAttachmentMaxFileSizeBytes}
      moduleCode="PR"
      onAttachmentsChange={onAttachmentsChange}
      onOcrApply={onOcrApply}
    />
  );
}
