import type { PettyCashReplenishmentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

export function PettyCashReplenishmentFileAttachmentFields({ page }: { page: PettyCashReplenishmentActionPageState }) {
  return (
    <TransactionFileAttachmentFields compact
      inputId="petty-cash-replenishment-attachments"
      inputName="pettyCashFundReplenishmentAttachments"
      uploadTitle="Upload Petty Cash Replenishment Documents"
      enableOcr
      moduleCode="PCR"
      attachments={page.values.attachments}
      isReadonly={page.isReadonly}
      onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
    />
  );
}
