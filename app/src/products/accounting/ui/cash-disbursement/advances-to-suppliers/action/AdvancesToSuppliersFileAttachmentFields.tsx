import type { AdvancesToSuppliersActionPageState } from "@/app/src/products/accounting/types/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

export function AdvancesToSuppliersFileAttachmentFields({ page }: { page: AdvancesToSuppliersActionPageState }) {
  return (
    <TransactionFileAttachmentFields compact
      inputId="advances-to-suppliers-attachments"
      inputName="advancesToSuppliersAttachments"
      uploadTitle="Upload Advances to Suppliers Documents"
      enableOcr
      moduleCode="ATS"
      attachments={page.values.attachments}
      isReadonly={page.isReadonly}
      onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
    />
  );
}
