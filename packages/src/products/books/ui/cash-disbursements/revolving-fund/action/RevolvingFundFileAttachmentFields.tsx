import type { RevolvingFundActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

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
