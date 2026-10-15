import type { DisbursementVoucherFileAttachmentFieldsProps } from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

export function DisbursementVoucherFileAttachmentFields({
  attachments,
  inputName = "disbursementVoucherAttachments",
  isReadonly,
  uploadTitle = "Attach Disbursement Voucher Files",
  onAttachmentsChange,
}: DisbursementVoucherFileAttachmentFieldsProps) {
  return (
    <TransactionFileAttachmentFields compact
      attachments={attachments}
      inputId="disbursement-voucher-file-attachments"
      inputName={inputName}
      isReadonly={isReadonly}
      uploadTitle={uploadTitle}
      enableOcr
      moduleCode="DV"
      onAttachmentsChange={onAttachmentsChange}
    />
  );
}
