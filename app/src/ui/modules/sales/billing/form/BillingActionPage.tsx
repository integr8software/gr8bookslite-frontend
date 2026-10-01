"use client";

import { useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { BillingHref } from "@/app/src/constants/modules/sales/billing/BillingConstants";
import { useBillingActionForm } from "@/app/src/hooks/modules/sales/billing/useBilling";
import type { BillingActionMode } from "@/app/src/types/modules/sales/billing/BillingTypes";
import { BillingDetailsForm } from "@/app/src/ui/modules/sales/billing/form/BillingContent";
import { BillingFormHeader } from "@/app/src/ui/modules/sales/billing/form/BillingFormHeader";
import { BillingEntrySection } from "@/app/src/ui/modules/sales/billing/entries/BillingEntrySection";
import { BillingNotFound } from "@/app/src/ui/modules/sales/billing/overview/BillingNotFound";
import { openBillingPdf } from "@/app/src/ui/modules/sales/billing/reports/BillingPdf";
import { BillingReportPreview } from "@/app/src/ui/modules/sales/billing/reports/BillingReportPreview";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleFileAttachmentFields } from "@/app/src/ui/shared/module/attachments/ModuleFileAttachmentFields";
import { SalesDocumentSupportSections } from "@/app/src/ui/modules/sales/shared/SalesDocumentSupportSections";

export function BillingActionPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const invoiceForm = useBillingActionForm(mode, recordId, () => {
    router.push(BillingHref);
  });

  if (invoiceForm.isRecordMissing) {
    return <BillingNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <BillingFormHeader
          mode={mode}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
          <ModuleSection number={1} title="Customer Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <BillingDetailsForm
                customerPartyOptions={invoiceForm.customerPartyOptions}
                isReadonly={isReadonly}
                responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
                section="customer"
                termOptions={invoiceForm.termOptions}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
              />
            </div>
          </ModuleSection>
          <ModuleSection number={2} title="Billing Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <BillingDetailsForm
                customerPartyOptions={invoiceForm.customerPartyOptions}
                isReadonly={isReadonly}
                responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
                section="invoice"
                termOptions={invoiceForm.termOptions}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
              />
            </div>
          </ModuleSection>
        </div>
        <ModuleSection number={3} title="Invoice Entries & Accounting" collapsible flush>
          <BillingEntrySection
            customerPartyOptions={invoiceForm.customerPartyOptions}
            isReadonly={isReadonly}
            responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
            values={invoiceForm.values}
            onAccountingRowsChange={invoiceForm.updateAccountingEntries}
            onRowsChange={invoiceForm.updateLineEntries}
          />
        </ModuleSection>
        <ModuleSection number={4} title="Attachments" collapsible>
          <ModuleFileAttachmentFields
            attachments={invoiceForm.values.attachments}
            inputId="billing-attachments"
            inputName="billing-attachments"
            isReadonly={isReadonly}
            title="Attach Billing Files"
            onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
          />
        </ModuleSection>
        <SalesDocumentSupportSections number={5} apiPath="/sales/billing" recordId={recordId} status={invoiceForm.values.status} />
      </section>
      <BillingReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openBillingPdf(invoiceForm.values)}
      />
    </>
  );
}

function getModeFromPathname(pathname: string): BillingActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
