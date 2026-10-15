import type { RevolvingFundActionPageState } from "@/app/src/products/accounting/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

export function RevolvingFundFileAttachmentFields({ page }: { page: RevolvingFundActionPageState }) {
  return (
    <TransactionFileAttachmentFields compact
      inputId="revolving-fund-attachments"
      inputName="revolvingFundAttachments"
      uploadTitle="Upload Revolving Fund Documents"
      enableOcr
      moduleCode="RF"
      attachments={page.values.attachments}
      isReadonly={page.isReadonly}
      onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
    />
  );
}
