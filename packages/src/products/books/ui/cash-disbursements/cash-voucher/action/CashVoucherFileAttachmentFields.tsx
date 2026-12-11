import type { CashVoucherFileAttachmentFieldsProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

export function CashVoucherFileAttachmentFields({
  attachments,
  inputName = "cashVoucherAttachments",
  isReadonly,
  uploadTitle = "Attach Cash Voucher Files",
  onAttachmentsChange,
  onOcrApply,
}: CashVoucherFileAttachmentFieldsProps) {
  return (
    <TransactionFileAttachmentFields compact
      attachments={attachments}
      inputId="cash-voucher-file-attachments"
      inputName={inputName}
      isReadonly={isReadonly}
      uploadTitle={uploadTitle}
      enableOcr={true}
      moduleCode="CV"
      onAttachmentsChange={onAttachmentsChange}
      onOcrApply={onOcrApply}
    />
  );
}


