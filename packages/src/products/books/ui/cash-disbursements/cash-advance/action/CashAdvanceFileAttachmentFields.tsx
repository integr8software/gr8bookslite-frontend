import type { CashAdvanceFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

export function CashAdvanceFileAttachmentFields({
  attachments,
  isReadonly,
  onAttachmentsChange,
}: {
  attachments: CashAdvanceFormValues["attachments"];
  isReadonly: boolean;
  onAttachmentsChange: (attachments: CashAdvanceFormValues["attachments"]) => void;
}) {
  return (
    <TransactionFileAttachmentFields compact
      attachments={attachments}
      inputId="cash-advance-file-attachments"
      inputName="cashAdvanceAttachments"
      isReadonly={isReadonly}
      uploadTitle="Attach Cash Advance Files"
      enableOcr
      moduleCode="CA"
      onAttachmentsChange={onAttachmentsChange}
    />
  );
}
