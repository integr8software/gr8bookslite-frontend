import type { CashAdvanceFormValues } from "@/app/src/products/accounting/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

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
