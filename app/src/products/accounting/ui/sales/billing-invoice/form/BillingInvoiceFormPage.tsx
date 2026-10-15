"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BillingInvoiceHref } from "@/app/src/products/accounting/constants/sales/billing-invoice/BillingInvoiceConstants";
import { useBillingInvoiceActionForm } from "@/app/src/products/accounting/hooks/sales/billing-invoice/useBillingInvoice";
import type {
  BillingInvoiceAccountEntry,
  BillingInvoiceActionMode,
  BillingInvoiceLineEntry,
} from "@/app/src/products/accounting/types/sales/billing-invoice/BillingInvoiceTypes";
import { BillingInvoiceDetailsForm } from "@/app/src/products/accounting/ui/sales/billing-invoice/form/BillingInvoiceContent";
import { BillingInvoiceFormHeader } from "@/app/src/products/accounting/ui/sales/billing-invoice/form/BillingInvoiceFormHeader";
import { BillingInvoiceEntrySection } from "@/app/src/products/accounting/ui/sales/billing-invoice/entries/BillingInvoiceEntrySection";
import { BillingInvoiceNotFound } from "@/app/src/products/accounting/ui/sales/billing-invoice/overview/BillingInvoiceNotFound";
import { openBillingInvoicePdf } from "@/app/src/products/accounting/ui/sales/billing-invoice/reports/BillingInvoicePdf";
import { BillingInvoiceReportPreview } from "@/app/src/products/accounting/ui/sales/billing-invoice/reports/BillingInvoiceReportPreview";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import { ModuleFileAttachmentFields } from "@/app/src/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";
import { SalesDocumentFinancialSummary } from "@/app/src/products/accounting/ui/transactions/sales/SalesDocumentFinancialSummary";
import { SalesDocumentSupportSections } from "@/app/src/products/accounting/ui/transactions/sales/SalesDocumentSupportSections";

export function BillingInvoiceFormPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const invoiceForm = useBillingInvoiceActionForm(mode, recordId, () => {
    router.push(BillingInvoiceHref);
  });

  if (invoiceForm.isLoading) {
    return null;
  }

  if (invoiceForm.isRecordMissing) {
    return <BillingInvoiceNotFound />;
  }

  function updateLineEntries(lineEntries: BillingInvoiceLineEntry[]) {
    invoiceForm.updateLineEntries(lineEntries);
  }

  function updateAccountEntries(accountEntries: BillingInvoiceAccountEntry[]) {
    invoiceForm.updateField("accountEntries", accountEntries);
  }

  return (
    <>
      <section className="grid gap-5">
        <BillingInvoiceFormHeader
          mode={mode}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <TransactionSection number={1} title="Customer & Invoice Information" collapsible>
          <BillingInvoiceDetailsForm
            customerPartyOptions={invoiceForm.customerPartyOptions}
            isReadonly={isReadonly}
            responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
            termOptions={invoiceForm.termOptions}
            values={invoiceForm.values}
            onUpdateField={invoiceForm.updateField}
          />
        </TransactionSection>
        <TransactionSection number={2} title="Invoice Entries & Accounting" collapsible flush>
          <BillingInvoiceEntrySection
            accountRows={invoiceForm.values.accountEntries}
            customerPartyOptions={invoiceForm.customerPartyOptions}
            isReadonly={isReadonly}
            responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
            rows={invoiceForm.values.lineEntries}
            onAccountRowsChange={updateAccountEntries}
            onRowsChange={updateLineEntries}
          />
        </TransactionSection>
        <SalesDocumentFinancialSummary grossAmount={invoiceForm.values.grossAmount} netAmount={invoiceForm.values.netAmount} taxAmount={invoiceForm.values.vatAmount} />
        <TransactionSection number={4} title="Attachments" collapsible>
          <ModuleFileAttachmentFields attachments={invoiceForm.values.attachments} inputId="billing-invoice-attachments" inputName="billing-invoice-attachments" isReadonly={isReadonly} title="Attach Billing Invoice Files" onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)} />
        </TransactionSection>
        <SalesDocumentSupportSections apiPath="/accounting/sales/billing-invoice" recordId={recordId} status={invoiceForm.values.status} />
      </section>
      <BillingInvoiceReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openBillingInvoicePdf(invoiceForm.values)}
      />
    </>
  );
}

function getModeFromPathname(pathname: string): BillingInvoiceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
