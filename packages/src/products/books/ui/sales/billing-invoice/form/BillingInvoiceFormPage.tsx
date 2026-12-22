"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { createBillingInvoicePartyDetails } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { BillingInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import { useBillingInvoiceActionForm } from "@gr8books/frontend/products/books/hooks/sales/billing-invoice/useBillingInvoice";
import type {
  BillingInvoiceAccountEntry,
  BillingInvoiceActionMode,
  BillingInvoiceLineEntry,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { BillingInvoiceDetailsForm } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/form/BillingInvoiceContent";
import { BillingInvoiceFormHeader } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/form/BillingInvoiceFormHeader";
import { BillingInvoiceEntrySection } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/entries/BillingInvoiceEntrySection";
import { BillingInvoiceNotFound } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/overview/BillingInvoiceNotFound";
import { BillingInvoiceReportPreview } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/reports/BillingInvoiceReportPreview";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import {
  TransactionAttachmentMaxFileSizeBytes,
  TransactionAttachmentMaxTotalSizeBytes,
} from "@gr8books/frontend/products/books/constants/transaction-setup/TransactionAttachmentConstants";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { CollectionReceiptHref, CollectionReceiptStatuses } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { useCollectionReceiptStore } from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceipt";
import {
  createBillingInvoiceCollectionReceiptHref,
  findBillingInvoiceCollectionReceipts,
  getBillingInvoiceCollectedAmount,
} from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceCollectionData";
import toast from "react-hot-toast";
import { ReceiptText } from "lucide-react";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/official-receipt/OfficialReceiptConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/provisional-receipt/ProvisionalReceiptConstants";

export function BillingInvoiceFormPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const partyStore = usePartiesStore();
  const projectQuery = useProjectMaintenanceLookup();
  const invoiceForm = useBillingInvoiceActionForm(mode, recordId, () => {
    router.push(BillingInvoiceHref);
  });
  const collectionReceipts = useCollectionReceiptStore((state) => state.receipts);
  const linkedCollectionReceipts = useMemo(
    () => findBillingInvoiceCollectionReceipts(invoiceForm.values.transactionNo, collectionReceipts),
    [collectionReceipts, invoiceForm.values.transactionNo],
  );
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

  if (invoiceForm.isLoading) {
    return null;
  }

  if (invoiceForm.isRecordMissing) {
    return <BillingInvoiceNotFound />;
  }

  function fillPartyDetails(partyCode: string, knownParty?: Parameters<typeof createBillingInvoicePartyDetails>[0]) {
    const party = knownParty ?? (partyCode ? partyStore.records.find((record) => record.partyCodeNo === partyCode) : null);
    const details = createBillingInvoicePartyDetails(party);
    invoiceForm.updateField("address", details.address);
    invoiceForm.updateField("contactPerson", details.contactPerson);
    invoiceForm.updateField("contactNo", details.contactNo);
  }

  function handleTrackerStepClick(step: { code: string }) {
    if (step.code !== "CR") return;
    const transactionNo = invoiceForm.values.transactionNo;
    // An unfinished receipt is continued before a new one is started.
    const unfinishedReceipt = linkedCollectionReceipts.find(
      (receipt) => receipt.status !== CollectionReceiptStatuses.Posted && receipt.status !== CollectionReceiptStatuses.Disapproved,
    );
    if (unfinishedReceipt) {
      router.push(`${CollectionReceiptHref}/view/${unfinishedReceipt.id}`);
      return;
    }

    if (invoiceForm.values.status === "Posted") {
      const latestReceipt = linkedCollectionReceipts.at(-1);
      const isFullyCollected =
        getBillingInvoiceCollectedAmount(transactionNo, collectionReceipts) >= parseMoneyNumberInput(invoiceForm.values.grossAmount) - 0.005;
      router.push(
        latestReceipt && isFullyCollected
          ? `${CollectionReceiptHref}/view/${latestReceipt.id}`
          : createBillingInvoiceCollectionReceiptHref(recordId, transactionNo),
      );
      return;
    }

    if (invoiceForm.values.status === "Pending" && recordId) {
      showApprovalRequiredToast({
        moduleCode: "BI",
        moduleLabel: "Billing Invoice",
        documentNo: transactionNo,
        referenceId: recordId,
        returnTo: createBillingInvoiceCollectionReceiptHref(recordId, transactionNo),
        navigate: router.push,
      });
      return;
    }

    toast.error("Post the Billing Invoice before preparing a Collection Receipt.");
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
          onSaveDraft={invoiceForm.saveAsDraft}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <ModuleTransactionTracker
          currentStep="BI"
          onStepClick={handleTrackerStepClick}
          steps={[
            {
              code: "BI",
              label: "Billing Invoice",
              documentNo: invoiceForm.values.transactionNo,
              href: recordId ? `${BillingInvoiceHref}/view/${recordId}` : undefined,
            },
            {
              code: "RECEIPTS",
              label: "Receipts",
              documentNo: "Choose",
              dropdownItems: [
                ...linkedCollectionReceipts.map((receipt) => ({
                  type: "link" as const,
                  icon: ReceiptText,
                  label: `Collection Receipt · ${receipt.receiptNo} (${receipt.status})`,
                  href: `${CollectionReceiptHref}/view/${receipt.id}`,
                })),
                {
                  type: "button" as const,
                  icon: ReceiptText,
                  label: "Create Collection Receipt",
                  onSelect: () => handleTrackerStepClick({ code: "CR" }),
                },
                ...([
                  ["Official Receipt", OfficialReceiptHref],
                  ["Acknowledgement Receipt", AcknowledgementReceiptHref],
                  ["Provisional Receipt", ProvisionalReceiptHref],
                ] as const).map(([label, href]) => ({
                  type: "link" as const,
                  icon: ReceiptText,
                  label: `Create ${label}`,
                  href: `${href}/add`,
                })),
              ],
            },
          ]}
        />
        <BillingInvoiceDetailsForm
          customerPartyOptions={customerPartyOptions}
          projectOptions={projectOptions}
          canAddParty={partyStore.permissions.canCreate}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
          onPartySelect={fillPartyDetails}
          isReadonly={isReadonly}
          isTransactionNoEditable={invoiceForm.isTransactionNoManual}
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
        <TransactionTotalsSummary
          number={6}
          title="Billing Invoice Totals"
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
          moduleName="Billing Invoice"
          apiPath="/sales/billing-invoice"
          recordId={recordId}
          status={invoiceForm.values.status}
          attachments={
            <TransactionFileAttachmentFields
              attachments={invoiceForm.values.attachments}
              inputId="billing-invoice-attachments"
              inputName="billing-invoice-attachments"
              maxFileSizeBytes={TransactionAttachmentMaxFileSizeBytes}
              maxTotalFileSizeBytes={TransactionAttachmentMaxTotalSizeBytes}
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

function getModeFromPathname(pathname: string): BillingInvoiceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
