import type { RevolvingFundActionPageState } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { TransactionFileAttachmentFields } from "@/app/src/ui/shared/transaction-setup/TransactionFileAttachmentFields";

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
