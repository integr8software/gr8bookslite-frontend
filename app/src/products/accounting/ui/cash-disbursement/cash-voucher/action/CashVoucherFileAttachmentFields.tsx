import type { CashVoucherFileAttachmentFieldsProps } from "@/app/src/products/accounting/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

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


