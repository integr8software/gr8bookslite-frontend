"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ServiceInvoiceHref } from "@/app/src/constants/modules/sales/service-invoice/ServiceInvoiceConstants";
import { useServiceInvoiceActionForm } from "@/app/src/hooks/modules/sales/service-invoice/useServiceInvoice";
import type { ServiceInvoiceActionMode } from "@/app/src/types/modules/sales/service-invoice/ServiceInvoiceTypes";
import { ServiceInvoiceCustomerFields } from "@/app/src/ui/modules/sales/service-invoice/form/ServiceInvoiceCustomerFields";
import { ServiceInvoiceFormHeader } from "@/app/src/ui/modules/sales/service-invoice/form/ServiceInvoicePageHeader";
import { ServiceInvoiceEntrySection } from "@/app/src/ui/modules/sales/service-invoice/entries/ServiceInvoiceEntrySection";
import { ServiceInvoiceNotFound } from "@/app/src/ui/modules/sales/service-invoice/overview/ServiceInvoiceNotFound";
import { openServiceInvoicePdf } from "@/app/src/ui/modules/sales/service-invoice/reports/ServiceInvoicePdf";
import { ServiceInvoiceReportPreview } from "@/app/src/ui/modules/sales/service-invoice/reports/ServiceInvoiceReportPreview";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleFileAttachmentFields } from "@/app/src/ui/shared/module/attachments/ModuleFileAttachmentFields";
import { SalesDocumentFinancialSummary, SalesDocumentSupportSections } from "@/app/src/ui/modules/sales/shared/SalesDocumentSupportSections";

export function ServiceInvoiceActionPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const invoiceForm = useServiceInvoiceActionForm(mode, recordId, () => {
    router.push(ServiceInvoiceHref);
  });

  if (invoiceForm.isRecordMissing) {
    return <ServiceInvoiceNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <ServiceInvoiceFormHeader
          mode={mode}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <ModuleSection number={1} title="Customer & Invoice Information" collapsible>
          <ServiceInvoiceCustomerFields isReadonly={isReadonly} values={invoiceForm.values} onUpdateField={invoiceForm.updateField} />
        </ModuleSection>
        <ModuleSection number={2} title="Invoice Entries & Accounting" collapsible flush>
          <ServiceInvoiceEntrySection
            errors={invoiceForm.errors}
            isReadonly={isReadonly}
            values={invoiceForm.values}
            onAccountingRowsChange={invoiceForm.updateAccountingEntries}
            onRowsChange={invoiceForm.updateLineEntries}
          />
        </ModuleSection>
        <SalesDocumentFinancialSummary grossAmount={invoiceForm.values.grossAmount} netAmount={invoiceForm.values.netAmount} taxAmount={invoiceForm.values.vatAmount} />
        <ModuleSection number={4} title="Attachments" collapsible>
          <ModuleFileAttachmentFields
            attachments={invoiceForm.values.attachments}
            inputId="service-invoice-attachments"
            inputName="service-invoice-attachments"
            isReadonly={isReadonly}
            title="Attach Service Invoice Files"
            onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
          />
        </ModuleSection>
        <SalesDocumentSupportSections apiPath="/sales/service-invoice" recordId={recordId} status={invoiceForm.values.status} />
      </section>
      <ServiceInvoiceReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openServiceInvoicePdf(invoiceForm.values)}
      />
    </>
  );
}

function getModeFromPathname(pathname: string): ServiceInvoiceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
