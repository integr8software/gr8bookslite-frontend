"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ServiceInvoiceHref } from "@gr8books/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import { useServiceInvoiceActionForm } from "@gr8books/books/hooks/sales/service-invoice/useServiceInvoice";
import type { ServiceInvoiceActionMode } from "@gr8books/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { ServiceInvoiceCustomerFields } from "@gr8books/books/ui/sales/service-invoice/form/ServiceInvoiceCustomerFields";
import { ServiceInvoiceFormHeader } from "@gr8books/books/ui/sales/service-invoice/form/ServiceInvoicePageHeader";
import { ServiceInvoiceEntrySection } from "@gr8books/books/ui/sales/service-invoice/entries/ServiceInvoiceEntrySection";
import { ServiceInvoiceNotFound } from "@gr8books/books/ui/sales/service-invoice/overview/ServiceInvoiceNotFound";
import { openServiceInvoicePdf } from "@gr8books/books/ui/sales/service-invoice/reports/ServiceInvoicePdf";
import { ServiceInvoiceReportPreview } from "@gr8books/books/ui/sales/service-invoice/reports/ServiceInvoiceReportPreview";
import { TransactionSection } from "@gr8books/books/ui/transaction-screen/TransactionSection";
import { ModuleFileAttachmentFields } from "@gr8books/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";
import { SalesDocumentFinancialSummary } from "@gr8books/books/ui/transactions/sales/SalesDocumentFinancialSummary";
import { SalesDocumentSupportSections } from "@gr8books/books/ui/transactions/sales/SalesDocumentSupportSections";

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
        <TransactionSection number={1} title="Customer & Invoice Information" collapsible>
          <ServiceInvoiceCustomerFields isReadonly={isReadonly} values={invoiceForm.values} onUpdateField={invoiceForm.updateField} />
        </TransactionSection>
        <TransactionSection number={2} title="Invoice Entries & Accounting" collapsible flush>
          <ServiceInvoiceEntrySection
            errors={invoiceForm.errors}
            isReadonly={isReadonly}
            values={invoiceForm.values}
            onAccountingRowsChange={invoiceForm.updateAccountingEntries}
            onRowsChange={invoiceForm.updateLineEntries}
          />
        </TransactionSection>
        <SalesDocumentFinancialSummary grossAmount={invoiceForm.values.grossAmount} netAmount={invoiceForm.values.netAmount} taxAmount={invoiceForm.values.vatAmount} />
        <TransactionSection number={4} title="Attachments" collapsible>
          <ModuleFileAttachmentFields
            attachments={invoiceForm.values.attachments}
            inputId="service-invoice-attachments"
            inputName="service-invoice-attachments"
            isReadonly={isReadonly}
            title="Attach Service Invoice Files"
            onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
          />
        </TransactionSection>
        <SalesDocumentSupportSections apiPath="/accounting/sales/service-invoice" recordId={recordId} status={invoiceForm.values.status} />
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
