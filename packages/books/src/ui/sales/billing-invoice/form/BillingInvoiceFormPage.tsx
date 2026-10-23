"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { usePartyManagementStore } from "@gr8books/books/hooks/party-management/usePartyManagement";
import { useProjectMaintenanceLookup } from "@gr8books/books/hooks/project-maintenance/useProjectMaintenance";
import { createProjectNameLookupOptions } from "@gr8books/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { getPartyDisplayName } from "@gr8books/books/data/party-management/PartyManagementData";
import { PartyManagementDrawer } from "@gr8books/books/ui/party-management/dialogs/PartyManagementDrawer";
import { BillingInvoiceHref } from "@gr8books/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import { useBillingInvoiceActionForm } from "@gr8books/books/hooks/sales/billing-invoice/useBillingInvoice";
import type {
  BillingInvoiceAccountEntry,
  BillingInvoiceActionMode,
  BillingInvoiceLineEntry,
} from "@gr8books/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { BillingInvoiceDetailsForm } from "@gr8books/books/ui/sales/billing-invoice/form/BillingInvoiceContent";
import { BillingInvoiceFormHeader } from "@gr8books/books/ui/sales/billing-invoice/form/BillingInvoiceFormHeader";
import { BillingInvoiceEntrySection } from "@gr8books/books/ui/sales/billing-invoice/entries/BillingInvoiceEntrySection";
import { BillingInvoiceNotFound } from "@gr8books/books/ui/sales/billing-invoice/overview/BillingInvoiceNotFound";
import { openBillingInvoicePdf } from "@gr8books/books/ui/sales/billing-invoice/reports/BillingInvoicePdf";
import { BillingInvoiceReportPreview } from "@gr8books/books/ui/sales/billing-invoice/reports/BillingInvoiceReportPreview";
import { TransactionSection } from "@gr8books/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/books/ui/transaction-screen/ModuleReferenceTable";
import { TransactionFileAttachmentFields } from "@gr8books/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { SalesDocumentFinancialSummary } from "@gr8books/books/ui/transactions/sales/SalesDocumentFinancialSummary";
import { SalesDocumentSupportSections } from "@gr8books/books/ui/transactions/sales/SalesDocumentSupportSections";

export function BillingInvoiceFormPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const partyStore = usePartyManagementStore();
  const projectQuery = useProjectMaintenanceLookup();
  const invoiceForm = useBillingInvoiceActionForm(mode, recordId, () => {
    router.push(BillingInvoiceHref);
  });
  const projectOptions = useMemo(
    () => createProjectNameLookupOptions({ currentProjectName: invoiceForm.values.projectName, options: projectQuery.data ?? [] }),
    [invoiceForm.values.projectName, projectQuery.data],
  );
  const customerPartyOptions = useMemo(() => {
    const options = [...invoiceForm.customerPartyOptions];
    if (invoiceForm.values.name && !options.some((option) => option.value === invoiceForm.values.name)) {
      options.unshift({ label: invoiceForm.values.code, name: invoiceForm.values.name, value: invoiceForm.values.name });
    }
    return options;
  }, [invoiceForm.customerPartyOptions, invoiceForm.values.code, invoiceForm.values.name]);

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
        <BillingInvoiceDetailsForm
          customerPartyOptions={customerPartyOptions}
          projectOptions={projectOptions}
          canAddParty={partyStore.permissions.canCreate}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
          isReadonly={isReadonly}
          responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
          termOptions={invoiceForm.termOptions}
          values={invoiceForm.values}
          onUpdateField={invoiceForm.updateField}
        />
        <ModuleReferenceTable
          number={3}
          collapsible
          rows={[
            ...(invoiceForm.values.soNo.trim() ? [{ moduleRefNo: invoiceForm.values.soNo, sourceModule: "Sales Order" }] : []),
            ...(invoiceForm.values.poNo.trim() ? [{ moduleRefNo: invoiceForm.values.poNo, sourceModule: "Purchase Order" }] : []),
          ]}
        />
        <TransactionSection number={4} title="Invoice Details" collapsible flush>
          <BillingInvoiceEntrySection
            entryView="items"
            accountRows={invoiceForm.values.accountEntries}
            customerPartyOptions={customerPartyOptions}
            isReadonly={isReadonly}
            responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
            rows={invoiceForm.values.lineEntries}
            onAccountRowsChange={updateAccountEntries}
            onRowsChange={updateLineEntries}
          />
        </TransactionSection>
        <TransactionSection number={5} title="Accounting Entries" collapsible flush>
          <BillingInvoiceEntrySection
            entryView="accounts"
            accountRows={invoiceForm.values.accountEntries}
            customerPartyOptions={customerPartyOptions}
            isReadonly={isReadonly}
            responsibilityCenterOptions={invoiceForm.responsibilityCenterOptions}
            rows={invoiceForm.values.lineEntries}
            onAccountRowsChange={updateAccountEntries}
            onRowsChange={updateLineEntries}
          />
        </TransactionSection>
        <SalesDocumentFinancialSummary
          number={6}
          grossAmount={invoiceForm.values.grossAmount}
          netAmount={invoiceForm.values.netAmount}
          taxAmount={invoiceForm.values.vatAmount}
        />
        <SalesDocumentSupportSections
          number={7}
          apiPath="/sales/billing-invoice"
          recordId={recordId}
          status={invoiceForm.values.status}
          attachments={
            <TransactionFileAttachmentFields
              attachments={invoiceForm.values.attachments}
              inputId="billing-invoice-attachments"
              inputName="billing-invoice-attachments"
              isReadonly={isReadonly}
              compact
              preserveDataUrl
              enableOcr
              moduleCode="BI"
              uploadTitle="Attach Billing Invoice Files"
              onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>
      <BillingInvoiceReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openBillingInvoicePdf(invoiceForm.values)}
      />
      <PartyManagementDrawer
        isOpen={!isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Customer"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={(record) => {
          invoiceForm.updateField("name", getPartyDisplayName(record));
          invoiceForm.updateField("code", record.partyCodeNo);
          setIsPartyDrawerOpen(false);
        }}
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
