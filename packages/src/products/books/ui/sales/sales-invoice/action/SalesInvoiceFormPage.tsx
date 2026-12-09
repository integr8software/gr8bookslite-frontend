"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { SalesInvoiceHref, SalesInvoiceModuleCode } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { isDeliveryReceiptActiveStatus } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { compareNumberedSalesFlowSources, earlierOpenSource, earlierOpenSources, hasReceiptBalance } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import {
  findDeliveryReceiptsByNumbers,
  toDeliveryReceiptTrackerTransactions,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptTrackerData";
import { useSalesInvoiceActionForm } from "@gr8books/frontend/products/books/hooks/sales/sales-invoice/useSalesInvoice";
import { calculateSalesInvoiceTotals } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { formatSalesInvoiceCurrency } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFormatters";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { useSalesQuotationStore } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotation";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { useBillingMaintenanceOptions } from "@gr8books/frontend/products/books/hooks/sales/shared/useBillingMaintenanceOptions";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type {
  SalesInvoiceAccountEntry,
  SalesInvoiceActionMode,
  SalesInvoiceLineItem,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { ModuleFileAttachment } from "@gr8books/frontend/shared/types/module/ModuleFileAttachmentTypes";
import { SalesInvoiceEntries } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntries";
import { SalesInvoiceReportPreview } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/reports/SalesInvoiceReportPreview";
import { SalesInvoiceActionHeader } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/action/SalesInvoiceActionHeader";
import { SalesInvoiceDetailsForm } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/action/SalesInvoiceDetailsForm";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { SalesInvoiceShipmentPanel } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/action/SalesInvoiceShipmentPanel";
import { SalesInvoiceAdjustmentsPanel } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/action/SalesInvoiceAdjustmentsPanel";
import { findSalesInvoiceMemoAdjustments } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { useCreditMemoStore } from "@gr8books/frontend/products/books/hooks/general-journal/credit-memo/useCreditMemo";
import { useDebitMemoStore } from "@gr8books/frontend/products/books/hooks/general-journal/debit-memo/useDebitMemo";
import { CollectionReceiptHref, CollectionReceiptStatuses } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { useCollectionReceiptStore } from "@gr8books/frontend/products/books/hooks/cash-receipt/collection-receipt/useCollectionReceipt";
import { fetchCollectionReceipt, updateCollectionReceipt } from "@gr8books/frontend/products/books/services/cash-receipt/collection-receipt/CollectionReceiptApi";
import type { CollectionReceiptRecord } from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import type { SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { ReceiptText } from "lucide-react";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { SalesInvoiceReceiptSource } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useSalesInvoiceReceiptCopy";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function SalesInvoiceFormPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  // The receipt to open once the Save started from the Receipts step finishes: CR, or an OR/AR/PR receipt module.
  const continueToReceiptRef = useRef<null | { kind: "CR" } | { kind: "RECEIPT"; href: string }>(null);
  const { receipts: collectionReceipts, isLoading: collectionReceiptsAreLoading, refreshRecords: refreshCollectionReceipts } = useCollectionReceiptStore();
  const invoiceForm = useSalesInvoiceActionForm(mode, recordId, (savedInvoice) => {
    const continueTo = continueToReceiptRef.current;
    if (continueTo?.kind === "RECEIPT") {
      continueToReceiptRef.current = null;
      const nextStepHref = getInvoiceReceiptHref(continueTo.href, savedInvoice.id, savedInvoice.invoiceNo);
      if (savedInvoice.status === "Posted") {
        router.push(nextStepHref);
        return;
      }
      showApprovalRequiredToast({
        moduleCode: "SI",
        moduleLabel: "Sales Invoice",
        documentNo: savedInvoice.invoiceNo,
        referenceId: savedInvoice.id,
        returnTo: nextStepHref,
        navigate: router.push,
      });
      if (mode === "add") router.replace(`${SalesInvoiceHref}/view/${savedInvoice.id}`);
      return;
    }
    if (continueTo?.kind === "CR") {
      continueToReceiptRef.current = null;
      const linkedReceipt = findCollectionReceiptForInvoice(savedInvoice, collectionReceipts);
      void resolveCollectionReceiptWorkflowHref(savedInvoice, linkedReceipt).then((nextStepHref) => {
        if (linkedReceipt?.status === CollectionReceiptStatuses.Draft) refreshCollectionReceipts();
        if (savedInvoice.status === "Posted") {
          router.push(nextStepHref);
        } else {
          showApprovalRequiredToast({
            moduleCode: "SI",
            moduleLabel: "Sales Invoice",
            documentNo: savedInvoice.invoiceNo,
            referenceId: savedInvoice.id,
            returnTo: nextStepHref,
            navigate: router.push,
          });
          if (mode === "add") router.replace(`${SalesInvoiceHref}/view/${savedInvoice.id}`);
        }
      }).catch(() => toast.error("Could not update the linked Collection Receipt from this Sales Invoice."));
      return;
    }

    if (mode === "add") {
      router.replace(`${SalesInvoiceHref}/view/${savedInvoice.id}`);
      return;
    }
    router.push(SalesInvoiceHref);
  });
  const sourceDeliveryReceiptId = searchParams.get("sourceDeliveryReceiptId");
  const appliedSourceDeliveryReceiptRef = useRef<string | null>(null);
  const partyStore = usePartyManagementStore();
  const partyRecords = partyStore.records;
  const { projects } = useProjectMaintenanceStore();
  const { responsibilityCenterOptions, termOptions } = useBillingMaintenanceOptions({
    responsibilityCenterFallbackOptions: EmptyLookupOptions,
    termFallbackOptions: EmptyLookupOptions,
  });
  const { requests: salesQuotations } = useSalesQuotationStore();
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = partyRecords
      .filter((party) => party.status === "Active" && party.partyCodeNo.trim())
      .map((party) => ({
        description: party.partyTypes.join(", "),
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        selectedDetails: party.partyCodeNo,
        value: party.partyCodeNo,
      }));
    if (invoiceForm.values.vceCode && !options.some((option) => option.value === invoiceForm.values.vceCode)) {
      options.unshift({
        description: "",
        label: invoiceForm.values.vceCode,
        name: invoiceForm.values.vceName || invoiceForm.values.vceCode,
        selectedDetails: invoiceForm.values.vceCode,
        value: invoiceForm.values.vceCode,
      });
    }
    return options;
  }, [invoiceForm.values.vceCode, invoiceForm.values.vceName, partyRecords]);
  const projectOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = projects
      .filter((project) => project.status === "Active" && project.projectCode.trim())
      .map((project) => ({
        label: project.projectCode,
        name: project.projectName,
        selectedDetails: project.projectCode,
        value: project.projectCode,
      }));
    if (invoiceForm.values.projectRef && !options.some((option) => option.value === invoiceForm.values.projectRef)) {
      options.unshift({
        label: invoiceForm.values.projectRef,
        name: invoiceForm.values.projectName || invoiceForm.values.projectRef,
        selectedDetails: invoiceForm.values.projectRef,
        value: invoiceForm.values.projectRef,
      });
    }
    return options;
  }, [invoiceForm.values.projectName, invoiceForm.values.projectRef, projects]);
  const deliveryReceiptCopyRecords = useMemo<AppCopyFromRecord[]>(
    () =>
      invoiceForm.deliveryReceipts
        .filter((receipt) => receipt.status === "Posted" && isDeliveryReceiptActiveStatus(receipt.status) &&
          hasReceiptBalance(receipt, invoiceForm.invoices) &&
          !earlierOpenSource(invoiceForm.deliveryReceipts, receipt, (candidate) => candidate.status === "Posted" && hasReceiptBalance(candidate, invoiceForm.invoices),
            compareNumberedSalesFlowSources))
        // DR FIFO order: document date, then DR number, then id (same as the backend).
        .sort(compareNumberedSalesFlowSources)
        .map((receipt) => ({
          documentDate: receipt.documentDate,
          id: receipt.id,
          partyName: receipt.customerName,
          remarks: [receipt.referenceNo, `Qty: ${receipt.totalQuantity.toFixed(2)}`].filter(Boolean).join(" | "),
          source: "Delivery Receipt",
          sourceNo: receipt.transactionNo,
        })),
    [invoiceForm.deliveryReceipts, invoiceForm.invoices],
  );
  const referenceRows = useMemo(() => {
    const referencedReceipts = invoiceForm.deliveryReceipts.filter((receipt) =>
      splitReferenceNumbers(invoiceForm.values.drNo).includes(receipt.transactionNo),
    );
    const salesOrderNumbers = Array.from(
      new Set(
        [
          ...splitReferenceNumbers(invoiceForm.values.soNo),
          ...referencedReceipts.flatMap((receipt) => splitReferenceNumbers(receipt.formValues?.soNo ?? "")),
        ].filter(Boolean),
      ),
    );
    const salesOrderRows = salesOrderNumbers.map((transactionNo) => {
      const order = invoiceForm.salesOrders.find((record) => record.transNo === transactionNo);
      return {
        moduleRefNo: transactionNo,
        sourceModule: "Sales Order",
        referenceDate: order?.prDate,
        href: order ? `${SalesOrderHref}/view/${order.id}` : undefined,
      };
    });
    const salesQuotationNumbers = Array.from(
      new Set(
        salesOrderNumbers.flatMap((transactionNo) => {
          const order = invoiceForm.salesOrders.find((record) => record.transNo === transactionNo);
          return splitReferenceNumbers(order?.referenceNo ?? "");
        }),
      ),
    );
    const salesQuotationRows = salesQuotationNumbers.map((transactionNo) => {
      const quotation = salesQuotations.find((record) => record.transNo === transactionNo);
      return {
        moduleRefNo: transactionNo,
        sourceModule: "Sales Quotation",
        referenceDate: quotation?.prDate,
        href: quotation ? `${SalesQuotationHref}/view/${quotation.id}` : undefined,
      };
    });
    const deliveryReceiptRows = splitReferenceNumbers(invoiceForm.values.drNo).map((transactionNo) => {
      const receipt = invoiceForm.deliveryReceipts.find((record) => record.transactionNo === transactionNo);
      return {
        moduleRefNo: transactionNo,
        sourceModule: "Delivery Receipt",
        referenceDate: receipt?.documentDate,
        href: receipt ? `${DeliveryReceiptHref}/view/${receipt.id}` : undefined,
      };
    });

    return [...salesQuotationRows, ...salesOrderRows, ...deliveryReceiptRows];
  }, [invoiceForm.deliveryReceipts, invoiceForm.salesOrders, invoiceForm.values.drNo, invoiceForm.values.soNo, salesQuotations]);
  const totals = useMemo(() => calculateSalesInvoiceTotals(invoiceForm.values.lineItems), [invoiceForm.values.lineItems]);
  const creditMemoStore = useCreditMemoStore();
  const debitMemoStore = useDebitMemoStore();
  // Credit/Debit Memos reference the SI No in their Reference No or entry Ref No (no link column).
  const memoAdjustments = useMemo(
    () =>
      findSalesInvoiceMemoAdjustments(
        mode === "add" ? "" : invoiceForm.values.transNo,
        totals.netAmount,
        creditMemoStore.records,
        debitMemoStore.records,
      ),
    [creditMemoStore.records, debitMemoStore.records, invoiceForm.values.transNo, mode, totals.netAmount],
  );
  const memoCreateQuery =
    mode !== "add" && recordId && invoiceForm.values.transNo.trim()
      ? new URLSearchParams({ source: "sales-invoice", siNo: invoiceForm.values.transNo.trim(), partyCode: invoiceForm.values.vceCode }).toString()
      : null;
  const linkedDeliveryReceipts = invoiceForm.deliveryReceipts.filter((receipt) =>
    splitReferenceNumbers(invoiceForm.values.drNo).includes(receipt.transactionNo),
  );
  const linkedDeliveryReceipt = invoiceForm.deliveryReceipts.find((receipt) =>
    splitReferenceNumbers(invoiceForm.values.drNo).includes(receipt.transactionNo),
  );
  const deliveryReceiptTrackerTransactions = toDeliveryReceiptTrackerTransactions(
    findDeliveryReceiptsByNumbers(invoiceForm.deliveryReceipts, invoiceForm.values.drNo),
  );
  const linkedSalesOrder = invoiceForm.salesOrders.find((order) =>
    splitReferenceNumbers(invoiceForm.values.soNo || linkedDeliveryReceipt?.formValues?.soNo || "").includes(order.transNo),
  );
  const linkedSalesQuotation = salesQuotations.find((quotation) =>
    splitReferenceNumbers(linkedSalesOrder?.referenceNo ?? "").includes(quotation.transNo),
  );
  const linkedCollectionReceipt = findCollectionReceiptForInvoice({
    invoiceNo: invoiceForm.values.transNo,
    formValues: invoiceForm.values,
  }, collectionReceipts);

  useEffect(() => {
    if (
      mode !== "add" ||
      !sourceDeliveryReceiptId ||
      invoiceForm.isDeliveryReceiptsLoading ||
      invoiceForm.isInvoicesLoading ||
      appliedSourceDeliveryReceiptRef.current === sourceDeliveryReceiptId
    ) {
      return;
    }

    const sourceReceipt = invoiceForm.deliveryReceipts.find((receipt) => receipt.id === sourceDeliveryReceiptId);
    appliedSourceDeliveryReceiptRef.current = sourceDeliveryReceiptId;
    if (!sourceReceipt) {
      toast.error("The selected Delivery Receipt could not be found.");
      return;
    }

    if (sourceReceipt.status !== "Posted") {
      showApprovalRequiredToast({
        moduleCode: "DR",
        moduleLabel: "Delivery Receipt",
        documentNo: sourceReceipt.transactionNo,
        referenceId: sourceReceipt.id,
        returnTo: `${SalesInvoiceHref}/add?sourceDeliveryReceiptId=${encodeURIComponent(sourceReceipt.id)}`,
        navigate: router.push,
      });
      return;
    }

    // FIFO: older posted DRs of this customer that are not fully invoiced join this SI, oldest first.
    const olderReceipts = earlierOpenSources(
      invoiceForm.deliveryReceipts.filter((receipt) => receipt.status === "Posted"),
      sourceReceipt,
      (candidate) => hasReceiptBalance(candidate, invoiceForm.invoices),
      compareNumberedSalesFlowSources,
    );
    invoiceForm.copyFromDeliveryReceipts([...olderReceipts.map((receipt) => receipt.id), sourceReceipt.id]);
    if (olderReceipts.length > 0) {
      const numbers = olderReceipts.map((receipt) => receipt.transactionNo).join(", ");
      toast(`${numbers} ${olderReceipts.length === 1 ? "is" : "are"} older and not invoiced yet, so ${olderReceipts.length === 1 ? "it was" : "they were"} added to this Sales Invoice (FIFO).`, { icon: "ℹ️" });
    }
  }, [
    invoiceForm.copyFromDeliveryReceipts,
    invoiceForm.deliveryReceipts,
    invoiceForm.invoices,
    invoiceForm.isDeliveryReceiptsLoading,
    invoiceForm.isInvoicesLoading,
    mode,
    sourceDeliveryReceiptId,
  ]);

  if (invoiceForm.isLoading) return null;
  if (invoiceForm.isRecordMissing)
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-white p-5 text-sm text-red-700">
        Sales invoice not found.
      </p>
    );

  function updateLineItems(lineItems: SalesInvoiceLineItem[]) {
    invoiceForm.updateField("lineItems", lineItems);
  }

  function updateAccountEntries(accountEntries: SalesInvoiceAccountEntry[]) {
    invoiceForm.updateField("accountEntries", accountEntries);
  }

  /** SQ > SO > DR > SI > OR/AR/PR: open the receipt for this invoice's unpaid balance, like the Collection Receipt step. */
  async function openInvoiceReceipt(receiptHref: string) {
    if (!isReadonly || !recordId) {
      // Add or edit: save and submit the invoice first (same as the CR step), then open the receipt or ask for approval.
      if (collectionReceiptsAreLoading) return;
      continueToReceiptRef.current = { kind: "RECEIPT", href: receiptHref };
      await invoiceForm.submitInvoice();
      continueToReceiptRef.current = null;
      return;
    }
    const receiptAddHref = getInvoiceReceiptHref(receiptHref, recordId, invoiceForm.values.transNo);
    if (invoiceForm.values.status === "Posted") {
      router.push(receiptAddHref);
      return;
    }
    showApprovalRequiredToast({
      moduleCode: "SI",
      moduleLabel: "Sales Invoice",
      documentNo: invoiceForm.values.transNo,
      referenceId: recordId,
      returnTo: receiptAddHref,
      navigate: router.push,
    });
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code !== "CR") {
      if (step.href) router.push(step.href);
      return;
    }

    if (isReadonly && recordId) {
      if (collectionReceiptsAreLoading) return;
      let nextStepHref: string;
      try {
        nextStepHref = await resolveCollectionReceiptWorkflowHref({
          id: recordId,
          invoiceNo: invoiceForm.values.transNo,
          formValues: invoiceForm.values,
          status: invoiceForm.values.status,
        }, linkedCollectionReceipt);
      } catch (caughtError) {
        toast.error(getApiErrorMessage(caughtError, "Could not update the linked Collection Receipt from this Sales Invoice."));
        return;
      }
      if (linkedCollectionReceipt?.status === CollectionReceiptStatuses.Draft) refreshCollectionReceipts();
      if (invoiceForm.values.status === "Posted") {
        router.push(nextStepHref);
      } else {
        showApprovalRequiredToast({
          moduleCode: "SI",
          moduleLabel: "Sales Invoice",
          documentNo: invoiceForm.values.transNo,
          referenceId: recordId,
          returnTo: nextStepHref,
          navigate: router.push,
        });
      }
      return;
    }

    if (collectionReceiptsAreLoading) return;
    continueToReceiptRef.current = { kind: "CR" };
    await invoiceForm.submitInvoice();
    continueToReceiptRef.current = null;
  }

  return (
    <>
      <section className="grid gap-5">
        <SalesInvoiceActionHeader
          copyFromRecords={deliveryReceiptCopyRecords}
          mode={mode}
          recordId={recordId}
          onCopyFromDeliveryReceipt={invoiceForm.copyFromDeliveryReceipts}
          onPreview={() => setIsReportPreviewOpen(true)}
          onSaveDraft={invoiceForm.saveAsDraft}
          values={invoiceForm.values}
          onSubmit={invoiceForm.submitInvoice}
        />
        <ModuleTransactionTracker
          currentStep="SI"
          onStepClick={handleTrackerStepClick}
          steps={[
            {
              code: "SQ",
              label: "Sales Quotation",
              documentNo: linkedSalesOrder?.referenceNo || undefined,
              href: linkedSalesQuotation ? `${SalesQuotationHref}/view/${linkedSalesQuotation.id}` : SalesQuotationHref,
            },
            {
              code: "SO",
              label: "Sales Order",
              documentNo: linkedSalesOrder?.transNo || invoiceForm.values.soNo || undefined,
              href: linkedSalesOrder ? `${SalesOrderHref}/view/${linkedSalesOrder.id}` : SalesOrderHref,
            },
            {
              code: "DR",
              label: "Delivery Receipt",
              documentNo: (deliveryReceiptTrackerTransactions.length > 1 ? deliveryReceiptTrackerTransactions.at(-1)?.documentNo : undefined) || invoiceForm.values.drNo || undefined,
              href: linkedDeliveryReceipt ? `${DeliveryReceiptHref}/view/${linkedDeliveryReceipt.id}` : DeliveryReceiptHref,
              // An SI can cover many DRs: the count button opens the list of all of them.
              transactions: deliveryReceiptTrackerTransactions,
            },
            {
              code: "SI",
              label: "Sales Invoice",
              documentNo: invoiceForm.values.transNo,
              href: recordId ? `${SalesInvoiceHref}/view/${recordId}` : undefined,
            },
            {
              code: "RECEIPTS",
              label: "Receipts",
              documentNo: "Choose",
              dropdownItems: [
                linkedCollectionReceipt
                  ? {
                      type: "link" as const,
                      icon: ReceiptText,
                      label: `Collection Receipt · ${linkedCollectionReceipt.receiptNo}`,
                      href: `${CollectionReceiptHref}/view/${linkedCollectionReceipt.id}`,
                    }
                  : {
                      type: "button" as const,
                      icon: ReceiptText,
                      label: "Create Collection Receipt",
                      onSelect: () => { void handleTrackerStepClick({ code: "CR" }); },
                    },
                {
                  type: "button" as const,
                  icon: ReceiptText,
                  label: "Create Official Receipt",
                  onSelect: () => { void openInvoiceReceipt(OfficialReceiptHref); },
                },
                {
                  type: "button" as const,
                  icon: ReceiptText,
                  label: "Create Acknowledgement Receipt",
                  onSelect: () => { void openInvoiceReceipt(AcknowledgementReceiptHref); },
                },
                {
                  type: "button" as const,
                  icon: ReceiptText,
                  label: "Create Provisional Receipt",
                  onSelect: () => { void openInvoiceReceipt(ProvisionalReceiptHref); },
                },
              ],
            },
          ]}
        />
        {invoiceForm.values.void && invoiceForm.values.status === "Cancelled" ? (
          <div role="status" className="rounded-lg border border-coralpink/40 bg-coralpink/10 px-4 py-3 text-sm text-darknavy">
            <p className="font-semibold">Voided Sales Invoice</p>
            <p className="mt-1">
              Voided on {new Date(invoiceForm.values.void.voidedAt).toLocaleString()}
              {invoiceForm.values.void.voidedByName ? ` by ${invoiceForm.values.void.voidedByName}` : ""}: {invoiceForm.values.void.reason}
            </p>
          </div>
        ) : null}
        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
          <TransactionSection number={1} title="Billing Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <SalesInvoiceDetailsForm
                section="customer"
                isReadonly={isReadonly}
                partyOptions={partyOptions}
                projectOptions={projectOptions}
                responsibilityCenterOptions={responsibilityCenterOptions}
                termOptions={termOptions}
                canAddParty={partyStore.permissions.canCreate}
                onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
              />
            </div>
          </TransactionSection>
          <TransactionSection number={2} title="Invoice Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <SalesInvoiceDetailsForm
                section="invoice"
                isReadonly={isReadonly}
                isTransactionNumberReadonly={invoiceForm.isTransactionNumberReadonly}
                canEditTerms={invoiceForm.canEditTerms}
                partyOptions={partyOptions}
                projectOptions={projectOptions}
                responsibilityCenterOptions={responsibilityCenterOptions}
                termOptions={termOptions}
                canAddParty={partyStore.permissions.canCreate}
                onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
                values={invoiceForm.values}
                onUpdateField={invoiceForm.updateField}
                deliveryReceiptHref={linkedDeliveryReceipt ? `${DeliveryReceiptHref}/view/${linkedDeliveryReceipt.id}` : undefined}
              />
            </div>
          </TransactionSection>
        </div>
        <ModuleReferenceTable number={3} collapsible rows={referenceRows} />
        <TransactionSection number={4} title="Shipment Information" collapsible flush>
          <SalesInvoiceShipmentPanel receipts={linkedDeliveryReceipts} />
        </TransactionSection>
        <TransactionSection number={5} title="Line Details" collapsible flush>
          <SalesInvoiceEntries
            entryView="items"
            accountRows={invoiceForm.values.accountEntries}
            isReadonly={isReadonly}
            receiptLineBalances={invoiceForm.receiptLineBalances}
            vatContext={invoiceForm.vatContext}
            discountControls={invoiceForm.discountControls}
            rows={invoiceForm.values.lineItems}
            onAccountRowsChange={updateAccountEntries}
            onRowsChange={updateLineItems}
          />
        </TransactionSection>
        <TransactionTotalsSummary
          number={6}
          title="Sales Invoice Totals"
          rows={[
            { label: "Gross Amount", value: formatSummaryMoney(totals.grossAmount, invoiceForm.values.currency) },
            // Like the line table: Discount and CWT rows show only when a line has them.
            ...(totals.discount > 0
              ? [{ label: "Discount", value: formatSummaryMoney(totals.discount, invoiceForm.values.currency, true) }]
              : []),
            { label: "Net before VAT", value: formatSummaryMoney(totals.netOfVatAmount, invoiceForm.values.currency) },
            { label: "VAT", value: formatSummaryMoney(totals.vatAmount, invoiceForm.values.currency) },
            { label: "Total Invoice Amount", value: formatSummaryMoney(totals.lineTotal, invoiceForm.values.currency) },
            ...(totals.ewtAmount > 0
              ? [{ label: "Less: CWT", value: formatSummaryMoney(totals.ewtAmount, invoiceForm.values.currency, true) }]
              : []),
          ]}
          // Accounts Receivable is debited with this amount; CWT is debited to the CWT receivable.
          totalLabel="Net Expected Collection"
          totalValue={formatSummaryMoney(totals.netAmount, invoiceForm.values.currency)}
        />
        <TransactionSection number={7} title="Journal Entries" collapsible flush>
          <SalesInvoiceEntries
            entryView="accounts"
            partyName={invoiceForm.values.vceName}
            particulars={invoiceForm.values.remarks}
            accountRows={invoiceForm.values.accountEntries}
            isReadonly={isReadonly}
            rows={invoiceForm.values.lineItems}
            onAccountRowsChange={updateAccountEntries}
            onRowsChange={updateLineItems}
          />
        </TransactionSection>
        <TransactionSection number={8} title="Adjustments (Credit/Debit Memos)" collapsible flush>
          <SalesInvoiceAdjustmentsPanel
            adjustments={memoAdjustments}
            invoiceAmount={totals.netAmount}
            formatAmount={(amount) => formatSummaryMoney(amount, invoiceForm.values.currency)}
            createQuery={memoCreateQuery}
            canCreateCreditMemo={creditMemoStore.permissions.canCreate}
            canCreateDebitMemo={debitMemoStore.permissions.canCreate}
          />
        </TransactionSection>
        <SalesDocumentSupportSections
          number={9}
          moduleName="Sales Invoice"
          apiPath="/sales/sales-invoice"
          recordId={recordId}
          status={invoiceForm.values.status}
          attachments={
            <TransactionFileAttachmentFields<ModuleFileAttachment>
              attachments={invoiceForm.values.attachments}
              inputId="sales-invoice-attachments"
              inputName="sales-invoice-attachments"
              isReadonly={isReadonly}
              compact
              enableOcr
              moduleCode={SalesInvoiceModuleCode}
              uploadTitle="Attach Sales Invoice Files"
              onAttachmentsChange={(attachments) => invoiceForm.updateField("attachments", attachments)}
            />
          }
        />
      </section>
      <SalesInvoiceReportPreview
        isOpen={isReportPreviewOpen}
        values={invoiceForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onPrint={() => window.print()}
      />
      <PartyManagementDrawer
        isOpen={!isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Customer"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={(record) => {
          invoiceForm.updateField("vceCode", record.partyCodeNo);
          invoiceForm.updateField("vceName", getPartyDisplayName(record));
          invoiceForm.applyCustomerDefaultTerms(record.termName);
          setIsPartyDrawerOpen(false);
        }}
      />
    </>
  );
}

const EmptyLookupOptions: AppAdvancedDropdownOption[] = [];

async function resolveCollectionReceiptWorkflowHref(
  invoice: Pick<SalesInvoiceRecord, "id" | "invoiceNo" | "formValues"> & { status: string },
  linkedReceipt?: CollectionReceiptRecord,
) {
  if (!linkedReceipt) return getCollectionReceiptHref(invoice.id, invoice.invoiceNo);
  const href = `${CollectionReceiptHref}/view/${linkedReceipt.id}`;
  if (invoice.status !== "Posted" || linkedReceipt.status !== CollectionReceiptStatuses.Draft) return href;

  const postingAccounts = invoice.formValues?.accountEntries.filter((entry) =>
    parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0,
  );
  const sourceAccount = postingAccounts?.find((entry) => entry.id === "accounts-receivable") ??
    postingAccounts?.find((entry) => /^accounts (?:receivable|payable)\b/i.test(entry.accountTitle.trim()));
  const accountCode = sourceAccount?.accountCode.trim();
  const accountTitle = sourceAccount?.accountTitle.trim();
  if (!accountCode || !accountTitle) return href;

  const receipt = await fetchCollectionReceipt(linkedReceipt.id);
  if (receipt.status !== CollectionReceiptStatuses.Draft || !receipt.formValues || !receipt.updatedAt) return href;
  let changed = false;
  const lineEntries = receipt.formValues.lineEntries.map((line) => {
    if (line.referenceNo.trim() !== invoice.invoiceNo) return line;
    const collectionType = line.collectionType.trim();
    const usesInvoiceAccount = !collectionType || collectionType === accountTitle || /^service fees$/i.test(collectionType);
    if (!usesInvoiceAccount || (line.collectionType === accountTitle && line.accountCode === accountCode && line.accountTitle === accountTitle)) return line;
    changed = true;
    return {
      ...line,
      accountCode,
      accountTitle,
      collectionType: accountTitle,
    };
  });
  if (changed) {
    await updateCollectionReceipt(
      {
        ...receipt,
        formValues: { ...receipt.formValues, lineEntries },
      },
      undefined,
      receipt.updatedAt,
    );
  }
  return href;
}

/** SQ > SO > DR > SI > OR/AR/PR: the receipt add page prefilled from this invoice's unpaid balance. */
function getInvoiceReceiptHref(receiptHref: string, invoiceId: string, invoiceNo: string) {
  return `${receiptHref}/add?${new URLSearchParams({ source: SalesInvoiceReceiptSource, sourceId: invoiceId, sourceNo: invoiceNo })}`;
}

function getCollectionReceiptHref(invoiceId: string, invoiceNo: string) {
  const query = new URLSearchParams({ source: "sales-invoice", sourceId: invoiceId, sourceNo: invoiceNo });
  return `${CollectionReceiptHref}/add?${query.toString()}`;
}

function findCollectionReceiptForInvoice(
  invoice: Pick<SalesInvoiceRecord, "invoiceNo" | "formValues">,
  receipts: CollectionReceiptRecord[],
) {
  const linked = receipts.filter((receipt) => splitReferenceNumbers(receipt.referenceNo).includes(invoice.invoiceNo));
  const unfinished = linked.find((receipt) => receipt.status !== CollectionReceiptStatuses.Posted && receipt.status !== CollectionReceiptStatuses.Cancelled);
  if (unfinished) return unfinished;
  const accountEntries = invoice.formValues?.accountEntries ?? [];
  const receivable = accountEntries.find((entry) => entry.id === "accounts-receivable") ??
    accountEntries.find((entry) => /^accounts (?:receivable|payable)\b/i.test(entry.accountTitle));
  const amount = receivable
    ? Math.max(parseMoneyNumberInput(receivable.debit), parseMoneyNumberInput(receivable.credit))
    : parseMoneyNumberInput(invoice.formValues?.amountDue ?? "0");
  const collected = linked.filter((receipt) => receipt.status === CollectionReceiptStatuses.Posted).reduce((sum, receipt) =>
    sum + (receipt.formValues?.lineEntries.filter((line) => line.referenceNo === invoice.invoiceNo)
      .reduce((total, line) => total + parseMoneyNumberInput(line.grossReceipt), 0) ?? receipt.amount), 0);
  return collected >= amount - 0.005 ? linked.find((receipt) => receipt.status === CollectionReceiptStatuses.Posted) : undefined;
}

function splitReferenceNumbers(value: string) {
  return value
    .split(/[,;]/)
    .map((referenceNo) => referenceNo.trim())
    .filter(Boolean);
}

function formatSummaryMoney(amount: number, currency: string, isDeduction = false) {
  return formatSalesInvoiceCurrency(isDeduction ? -Math.abs(amount) : amount, currency);
}

function getModeFromPathname(pathname: string): SalesInvoiceActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}
