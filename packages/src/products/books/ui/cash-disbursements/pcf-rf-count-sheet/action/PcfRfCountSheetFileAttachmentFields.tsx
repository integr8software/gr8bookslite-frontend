import { PcfRfCountSheetModuleCode } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type { PcfRfCountSheetFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

/** Count sheet attachments with OCR scan-and-store (module PRCS). Nothing is auto-filled from the scan. */
export function PcfRfCountSheetFileAttachmentFields({
  attachments,
  isReadonly,
  onAttachmentsChange,
}: {
  attachments: PcfRfCountSheetFormValues["attachments"];
  isReadonly: boolean;
  onAttachmentsChange?: (attachments: PcfRfCountSheetFormValues["attachments"]) => void;
}) {
  return (
    <TransactionFileAttachmentFields
      compact
      attachments={attachments}
      inputId="pcf-rf-count-sheet-file-attachments"
      inputName="pcfRfCountSheetAttachments"
      isReadonly={isReadonly}
      uploadTitle="Attach Count Sheet Files"
      enableOcr
      moduleCode={PcfRfCountSheetModuleCode}
      onAttachmentsChange={(next) => onAttachmentsChange?.(next)}
    />
  );
}
