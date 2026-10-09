import type { CashVoucherFileAttachmentFieldsProps } from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";
import { TransactionFileAttachmentFields } from "@/app/src/ui/shared/transaction-setup/TransactionFileAttachmentFields";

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


