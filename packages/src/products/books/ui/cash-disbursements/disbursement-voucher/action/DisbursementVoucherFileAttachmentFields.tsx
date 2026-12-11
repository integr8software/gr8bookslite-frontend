import type { DisbursementVoucherFileAttachmentFieldsProps } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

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
