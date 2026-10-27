"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPartyOptions } from "@gr8books/frontend/products/books/services/party-management/PartyManagementApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { useBillingMaintenanceOptions } from "@gr8books/frontend/products/books/hooks/sales/shared/useBillingMaintenanceOptions";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ServiceInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import { useServiceInvoiceActionForm } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoice";
import type { ServiceInvoiceActionMode } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { ServiceInvoiceCustomerFields } from "@gr8books/frontend/products/books/ui/sales/service-invoice/form/ServiceInvoiceCustomerFields";
import { ServiceInvoiceFormHeader } from "@gr8books/frontend/products/books/ui/sales/service-invoice/form/ServiceInvoicePageHeader";
import { ServiceInvoiceEntrySection } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceEntrySection";
import { ServiceInvoiceNotFound } from "@gr8books/frontend/products/books/ui/sales/service-invoice/overview/ServiceInvoiceNotFound";
import { openServiceInvoicePdf } from "@gr8books/frontend/products/books/ui/sales/service-invoice/reports/ServiceInvoicePdf";
import { ServiceInvoiceReportPreview } from "@gr8books/frontend/products/books/ui/sales/service-invoice/reports/ServiceInvoiceReportPreview";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleFileAttachmentFields } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

export function ServiceInvoiceActionPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const partyStore = usePartyManagementStore();
  const partyQuery = useQuery({ queryKey: PartyManagementQueryKeys.customerOptions("sales-service-invoice"), queryFn: () => fetchPartyOptions("Customer") });
  const projectQuery = useProjectMaintenanceLookup();
  const { responsibilityCenterOptions, termOptions } = useBillingMaintenanceOptions({
    responsibilityCenterFallbackOptions: EmptyLookupOptions,
    termFallbackOptions: EmptyLookupOptions,
  });
  const invoiceForm = useServiceInvoiceActionForm(mode, recordId, () => {
    router.push(ServiceInvoiceHref);
  });
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => {
      const options = (partyQuery.data ?? []).map((party) => ({ label: party.code, name: party.name, value: party.name, selectedDetails: party.code }));
      if (invoiceForm.values.name && !options.some((option) => option.value === invoiceForm.values.name)) {
        options.unshift({ label: invoiceForm.values.code, name: invoiceForm.values.name, value: invoiceForm.values.name, selectedDetails: invoiceForm.values.code });
      }
      return options;
    },
    [invoiceForm.values.code, invoiceForm.values.name, partyQuery.data],
  );
  const projectOptions = useMemo(
    () => createProjectNameLookupOptions({ currentProjectName: invoiceForm.values.projectName, options: projectQuery.data ?? [] }),
    [invoiceForm.values.projectName, projectQuery.data],
  );
  const customerEmptyMessage = partyQuery.isPending
    ? "Loading customers..."
    : partyQuery.isError
      ? "Unable to load customers."
      : partyQuery.isSuccess && partyQuery.data.length === 0
        ? "No customers available."
        : "No matching customers found.";
  const invoiceTotals = invoiceForm.values.lineEntries.reduce(
    (totals, row) => ({
      gross: totals.gross + parseMoneyNumberInput(row.netAmount),
      discount: totals.discount + parseMoneyNumberInput(row.discountAmount),
      netBeforeVat: totals.netBeforeVat + Math.max(0, parseMoneyNumberInput(row.netAmount) - parseMoneyNumberInput(row.discountAmount) - (row.vatInclusive.toLowerCase() === "true" ? parseMoneyNumberInput(row.vatAmount) : 0)),
      vat: totals.vat + parseMoneyNumberInput(row.vatAmount),
      total: totals.total + parseMoneyNumberInput(row.grossAmount),
    }),
    { gross: 0, discount: 0, netBeforeVat: 0, vat: 0, total: 0 },
  );

  if (invoiceForm.isRecordMissing) {
    return <ServiceInvoiceNotFound />;
  }

  return (
    <>
      <section className="grid gap-5">
        <ServiceInvoiceFormHeader
          mode={mode}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSaveDraft={invoiceForm.saveAsDraft}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <ServiceInvoiceCustomerFields
          isReadonly={isReadonly}
          values={invoiceForm.values}
          partyOptions={partyOptions}
          customerEmptyMessage={customerEmptyMessage}
          projectOptions={projectOptions}
          responsibilityCenterOptions={responsibilityCenterOptions}
          termOptions={termOptions}
          canAddParty={partyStore.permissions.canCreate}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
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
        <TransactionSection number={4} title="Service Invoice Details" collapsible flush className="overflow-hidden">
          <ServiceInvoiceEntrySection
            entryView="service"
            partyOptions={partyOptions}
            responsibilityCenterOptions={responsibilityCenterOptions}
            errors={invoiceForm.errors}
            isReadonly={isReadonly}
            values={invoiceForm.values}
            onAccountingRowsChange={invoiceForm.updateAccountingEntries}
            onRowsChange={invoiceForm.updateLineEntries}
          />
        </TransactionSection>
        <TransactionSection number={5} title="Accounting Entries" collapsible flush className="overflow-hidden">
          <ServiceInvoiceEntrySection
            entryView="accounting"
            partyOptions={partyOptions}
            responsibilityCenterOptions={responsibilityCenterOptions}
            errors={invoiceForm.errors}
            isReadonly={isReadonly}
            values={invoiceForm.values}
            onAccountingRowsChange={invoiceForm.updateAccountingEntries}
            onRowsChange={invoiceForm.updateLineEntries}
          />
        </TransactionSection>
        <TransactionTotalsSummary
          number={6}
          title="Service Invoice Totals"
          rows={[
            { label: "Gross Amount", value: formatCurrency(invoiceTotals.gross, invoiceForm.values.currency) },
            { label: "Discount", value: invoiceTotals.discount > 0 ? `− ${formatCurrency(invoiceTotals.discount, invoiceForm.values.currency)}` : formatCurrency(0, invoiceForm.values.currency) },
            { label: "Net before VAT", value: formatCurrency(invoiceTotals.netBeforeVat, invoiceForm.values.currency) },
            { label: "VAT", value: formatCurrency(invoiceTotals.vat, invoiceForm.values.currency) },
          ]}
          totalLabel="Total Amount"
          totalValue={formatCurrency(invoiceTotals.total, invoiceForm.values.currency)}
        />
        <SalesDocumentSupportSections
          number={7}
          moduleName="Service Invoice"
          apiPath="/sales/service-invoice"
          recordId={recordId}
          status={invoiceForm.values.status}
          attachments={
            <ModuleFileAttachmentFields
              attachments={invoiceForm.values.attachments}
              inputId="service-invoice-attachments"
              inputName="service-invoice-attachments"
              isReadonly={isReadonly}
              title="Attach Service Invoice Files"
              onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>
      <ServiceInvoiceReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openServiceInvoicePdf(invoiceForm.values)}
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

const EmptyLookupOptions: AppAdvancedDropdownOption[] = [];

function getModeFromPathname(pathname: string): ServiceInvoiceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
