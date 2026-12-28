"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ReceiptText } from "lucide-react";
import { fetchPartyOptions } from "@gr8books/frontend/products/books/services/parties/PartiesApi";
import { PartiesQueryKeys } from "@gr8books/frontend/products/books/services/parties/PartiesQueryKeys";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { createBillingInvoicePartyDetails } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import { useBillingMaintenanceOptions } from "@gr8books/frontend/products/books/hooks/sales/shared/useBillingMaintenanceOptions";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { ServiceInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/service-invoice/ServiceInvoiceConstants";
import { SalesQuotationServicesApprovedStatus, SalesQuotationServicesHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation-services/SalesQuotationServicesConstants";
import { fetchSalesQuotationServices, fetchSalesQuotationServicesById } from "@gr8books/frontend/products/books/services/sales/sales-quotation-services/SalesQuotationServicesApi";
import { SalesQuotationServicesQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-quotation-services/SalesQuotationServicesQueryKeys";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/official-receipt/OfficialReceiptConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/provisional-receipt/ProvisionalReceiptConstants";
import { useServiceInvoiceLinkedReceipts } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceLinkedReceipts";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { useServiceInvoiceActionForm } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoice";
import type { ServiceInvoiceActionMode } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { ServiceInvoiceCustomerFields } from "@gr8books/frontend/products/books/ui/sales/service-invoice/form/ServiceInvoiceCustomerFields";
import { ServiceInvoiceFormHeader } from "@gr8books/frontend/products/books/ui/sales/service-invoice/form/ServiceInvoicePageHeader";
import { ServiceInvoiceEntrySection } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceEntrySection";
import { ServiceInvoiceNotFound } from "@gr8books/frontend/products/books/ui/sales/service-invoice/overview/ServiceInvoiceNotFound";
import { ServiceInvoiceReportPreview } from "@gr8books/frontend/products/books/ui/sales/service-invoice/reports/ServiceInvoiceReportPreview";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { ModuleFileAttachmentFields } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";

export function ServiceInvoiceActionPage() {
  return <Suspense fallback={null}><ServiceInvoiceActionContent /></Suspense>;
}

function ServiceInvoiceActionContent() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const sourceQuotationId = mode === "add" ? searchParams.get("sourceServiceQuotationId") : null;
  const appliedQuotationId = useRef<string | null>(null);
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const partyStore = usePartiesStore();
  const partyQuery = useQuery({ queryKey: PartiesQueryKeys.customerOptions("sales-service-invoice"), queryFn: () => fetchPartyOptions("Customer") });
  const projectQuery = useProjectMaintenanceLookup();
  const { responsibilityCenterOptions, termOptions } = useBillingMaintenanceOptions({
    responsibilityCenterFallbackOptions: EmptyLookupOptions,
    termFallbackOptions: EmptyLookupOptions,
  });
  const invoiceForm = useServiceInvoiceActionForm(mode, recordId, (saved) => {
    router.push(mode === "add" ? `${ServiceInvoiceHref}/view/${saved.id}` : ServiceInvoiceHref);
    // Saved and routed to Approval Management: approving it returns the user to the Collection Receipt step.
    if (saved.status === "For Approval") {
      showApprovalRequiredToast({
        moduleCode: "SVI",
        moduleLabel: "Service Invoice",
        documentNo: saved.transactionNo,
        referenceId: saved.id,
        returnTo: getServiceReceiptHref("CR", saved.id, saved.transactionNo),
        navigate: router.push,
      });
    }
  });
  const sourceQuotationQuery = useQuery({
    queryKey: SalesQuotationServicesQueryKeys.byId(sourceQuotationId),
    queryFn: () => fetchSalesQuotationServicesById(sourceQuotationId ?? ""),
    enabled: Boolean(sourceQuotationId),
    retry: false,
  });
  const availableQuotationsQuery = useQuery({
    queryKey: SalesQuotationServicesQueryKeys.approved(),
    queryFn: fetchSalesQuotationServices,
    enabled: mode === "add" || mode === "edit",
    retry: false,
  });
  const approvedQuotations = (availableQuotationsQuery.data ?? []).filter((quotation) => quotation.formValues.status === SalesQuotationServicesApprovedStatus);
  const quotationCopyRecords = approvedQuotations.map((quotation) => ({
    id: quotation.id,
    source: "Service Quotation",
    sourceNo: quotation.formValues.transNo,
    partyName: quotation.formValues.partyName,
    amount: quotation.amount.toFixed(2),
    documentDate: quotation.formValues.prDate,
  }));
  const linkedQuotationQuery = useQuery({
    queryKey: SalesQuotationServicesQueryKeys.byTransactionNo(invoiceForm.values.referenceNo),
    queryFn: fetchSalesQuotationServices,
    enabled: Boolean(invoiceForm.values.referenceNo),
    retry: false,
  });
  const linkedQuotation = sourceQuotationQuery.data ?? linkedQuotationQuery.data?.find((quotation) => quotation.formValues.transNo === invoiceForm.values.referenceNo);
  const invoiceNo = invoiceForm.values.transactionNo;
  const linkedReceipts = useServiceInvoiceLinkedReceipts(invoiceNo);
  useEffect(() => {
    // Wait for parties too: the copy takes contact details from the party when the quotation has none.
    if (!sourceQuotationId || !sourceQuotationQuery.isFetched || partyStore.isLoading || appliedQuotationId.current === sourceQuotationId) return;
    appliedQuotationId.current = sourceQuotationId;
    if (!sourceQuotationQuery.data || sourceQuotationQuery.data.formValues.status !== SalesQuotationServicesApprovedStatus) {
      toast.error("The Service Quotation must be approved before it can be copied into a Service Invoice.");
      return;
    }
    const { partyCode } = sourceQuotationQuery.data.formValues;
    invoiceForm.copyFromServiceQuotation(sourceQuotationQuery.data, partyStore.records.find((record) => record.partyCodeNo === partyCode));
  }, [sourceQuotationId, sourceQuotationQuery.data, sourceQuotationQuery.isFetched, partyStore.isLoading, partyStore.records, invoiceForm.copyFromServiceQuotation]);
  const continueToReceipt = useCallback((code: string) => {
    const receipt = linkedReceipts[code as keyof typeof linkedReceipts]?.find((candidate) => candidate.status !== "Posted");
    if (receipt) {
      const baseHref = { CR: CollectionReceiptHref, OR: OfficialReceiptHref, AR: AcknowledgementReceiptHref, PVR: ProvisionalReceiptHref }[code as keyof typeof linkedReceipts];
      router.push(`${baseHref}/view/${receipt.id}`);
      return;
    }
    if (!recordId) {
      toast("Save the Service Invoice first, then submit and post it to create a receipt.");
      invoiceForm.submitInvoice();
      return;
    }
    if (invoiceForm.values.status !== "Posted") {
      if (invoiceForm.values.status === "Disapproved" || invoiceForm.values.status === "Cancelled") {
        toast.error(`This Service Invoice is ${invoiceForm.values.status.toLowerCase()}. Update and resubmit it before creating a receipt.`);
        return;
      }
      // Draft / For Approval: approve it in Approval Management, then continue to the receipt (like SQ → SO).
      showApprovalRequiredToast({
        moduleCode: "SVI",
        moduleLabel: "Service Invoice",
        documentNo: invoiceForm.values.transactionNo,
        referenceId: recordId,
        returnTo: getServiceReceiptHref(code, recordId, invoiceForm.values.transactionNo),
        navigate: router.push,
      });
      return;
    }
    router.push(getServiceReceiptHref(code, recordId, invoiceForm.values.transactionNo));
  }, [invoiceForm.submitInvoice, invoiceForm.values.status, invoiceForm.values.transactionNo, linkedReceipts, recordId, router]);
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
  // A saved term stays visible even when it is no longer active.
  const selectableTermOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const savedTerm = invoiceForm.values.terms;
    return !savedTerm || termOptions.some((option) => option.value === savedTerm) ? termOptions : [{ name: savedTerm, value: savedTerm }, ...termOptions];
  }, [invoiceForm.values.terms, termOptions]);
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
      ewt: totals.ewt + parseMoneyNumberInput(row.ewtAmount),
    }),
    { gross: 0, discount: 0, netBeforeVat: 0, vat: 0, total: 0, ewt: 0 },
  );

  if (invoiceForm.isRecordMissing) {
    return <ServiceInvoiceNotFound />;
  }

  function fillPartyDetails(partyCode: string, knownParty?: Parameters<typeof createBillingInvoicePartyDetails>[0]) {
    const party = knownParty ?? (partyCode ? partyStore.records.find((record) => record.partyCodeNo === partyCode) : null);
    const details = createBillingInvoicePartyDetails(party);
    invoiceForm.updateField("address", details.address);
    invoiceForm.updateField("contactPerson", details.contactPerson);
    invoiceForm.updateField("contactNo", details.contactNo);
  }

  return (
    <>
      <section className="grid gap-5">
        <ServiceInvoiceFormHeader
          mode={mode}
          copyFromRecords={quotationCopyRecords}
          isCopyFromLoading={availableQuotationsQuery.isFetching || partyStore.isLoading}
          onCopyFrom={(ids) => {
            const quotation = approvedQuotations.find((candidate) => candidate.id === ids[0]);
            if (quotation) {
              invoiceForm.copyFromServiceQuotation(quotation, partyStore.records.find((record) => record.partyCodeNo === quotation.formValues.partyCode));
            }
          }}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSaveDraft={invoiceForm.saveAsDraft}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <ModuleTransactionTracker currentStep="SVI" label="Service invoice workflow" onStepClick={(step) => {
          if (["CR", "OR", "AR", "PVR"].includes(step.code)) continueToReceipt(step.code);
          else if (step.href) router.push(step.href);
        }} steps={[
          { code: "SQS", label: "Service Quotation", documentNo: linkedQuotation?.formValues.transNo ?? invoiceForm.values.referenceNo, href: linkedQuotation ? `${SalesQuotationServicesHref}/view/${linkedQuotation.id}` : SalesQuotationServicesHref },
          { code: "SVI", label: "Service Invoice", documentNo: invoiceForm.values.transactionNo, href: recordId ? `${ServiceInvoiceHref}/view/${recordId}` : undefined },
          { code: "RECEIPTS", label: "Receipts", documentNo: "Choose", dropdownItems: [
            ...(["CR", "OR", "AR", "PVR"] as const).map((code) => {
              const receipt = linkedReceipts[code].find((candidate) => candidate.status !== "Posted") ?? linkedReceipts[code][0];
              const baseHref = { CR: CollectionReceiptHref, OR: OfficialReceiptHref, AR: AcknowledgementReceiptHref, PVR: ProvisionalReceiptHref }[code];
              const label = { CR: "Collection Receipt", OR: "Official Receipt", AR: "Acknowledgement Receipt", PVR: "Provisional Receipt" }[code];
              return receipt
                ? { type: "link" as const, icon: ReceiptText, label: `${label} · ${receipt.receiptNo}`, href: `${baseHref}/view/${receipt.id}` }
                : { type: "button" as const, icon: ReceiptText, label: `Create ${label}`, onSelect: () => continueToReceipt(code) };
            }),
          ] },
        ]} />
        <ServiceInvoiceCustomerFields
          isReadonly={isReadonly}
          isTransactionNoEditable={invoiceForm.isTransactionNoManual}
          quotationHref={linkedQuotation ? `${SalesQuotationServicesHref}/view/${linkedQuotation.id}` : undefined}
          values={invoiceForm.values}
          partyOptions={partyOptions}
          customerEmptyMessage={customerEmptyMessage}
          projectOptions={projectOptions}
          termOptions={selectableTermOptions}
          canAddParty={partyStore.permissions.canCreate}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
          onPartySelect={fillPartyDetails}
          onUpdateField={invoiceForm.updateField}
        />
        <ModuleReferenceTable
          number={3}
          collapsible
          rows={[
            // Source Service Quotation (Copy From / SVI step); referenceNo holds its transaction number.
            ...(invoiceForm.values.referenceNo.trim()
              ? [{
                  moduleRefNo: invoiceForm.values.referenceNo,
                  sourceModule: "Service Quotation",
                  referenceDate: linkedQuotation?.formValues.prDate,
                  href: linkedQuotation ? `${SalesQuotationServicesHref}/view/${linkedQuotation.id}` : undefined,
                }]
              : []),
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
            { label: "Total Amount", value: formatCurrency(invoiceTotals.total, invoiceForm.values.currency) },
            { label: "Less: EWT", value: invoiceTotals.ewt > 0 ? `− ${formatCurrency(invoiceTotals.ewt, invoiceForm.values.currency)}` : formatCurrency(0, invoiceForm.values.currency) },
          ]}
          totalLabel="Total Amount Due"
          totalValue={formatCurrency(Math.max(invoiceTotals.total - invoiceTotals.ewt, 0), invoiceForm.values.currency)}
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
        customerTin={partyStore.records.find((record) => record.partyCodeNo === invoiceForm.values.code)?.tin ?? ""}
        onClose={() => setIsReportPreviewOpen(false)}
      />
      <PartiesDrawer
        isOpen={!isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Customer"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={(record) => {
          invoiceForm.updateField("name", getPartyDisplayName(record));
          invoiceForm.updateField("code", record.partyCodeNo);
          fillPartyDetails(record.partyCodeNo, record);
          setIsPartyDrawerOpen(false);
        }}
      />
    </>
  );
}

function getServiceReceiptHref(code: string, invoiceId: string, invoiceNo: string) {
  const baseHref = { CR: CollectionReceiptHref, OR: OfficialReceiptHref, AR: AcknowledgementReceiptHref, PVR: ProvisionalReceiptHref }[code as "CR" | "OR" | "AR" | "PVR"] ?? CollectionReceiptHref;
  return `${baseHref}/add?${new URLSearchParams({ source: "service-invoice", sourceId: invoiceId, sourceNo: invoiceNo })}`;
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
