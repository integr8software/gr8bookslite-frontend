import type { RevolvingFundReplenishmentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

export function RevolvingFundReplenishmentFileAttachmentFields({ page }: { page: RevolvingFundReplenishmentActionPageState }) {
  return (
    <TransactionFileAttachmentFields compact
      inputId="revolving-fund-replenishment-attachments"
      inputName="revolvingFundFundReplenishmentAttachments"
      uploadTitle="Upload Revolving Fund Replenishment Documents"
      enableOcr
      moduleCode="RFR"
      attachments={page.values.attachments}
      isReadonly={page.isReadonly}
      onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
    />
  );
}
