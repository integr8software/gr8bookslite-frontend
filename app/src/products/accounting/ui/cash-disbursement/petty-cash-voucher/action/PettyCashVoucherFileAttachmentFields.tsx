import type { PettyCashVoucherActionPageState } from "@/app/src/products/accounting/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

export function PettyCashVoucherFileAttachmentFields({ page }: { page: PettyCashVoucherActionPageState }) {
  return (
    <TransactionFileAttachmentFields compact
      inputId="petty-cash-voucher-attachments"
      inputName="pettyCashVoucherAttachments"
      uploadTitle="Upload Petty Cash Voucher Documents"
      enableOcr
      moduleCode="PCV"
      attachments={page.values.attachments}
      isReadonly={page.isReadonly}
      onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
    />
  );
}
