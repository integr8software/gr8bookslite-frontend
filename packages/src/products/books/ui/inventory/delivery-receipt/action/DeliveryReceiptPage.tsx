"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { useDeliveryReceiptActionForm } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { useDeliveryReceiptPageLookups } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceiptPageLookups";
import { useModuleApprovalAuditActivity } from "@gr8books/frontend/shared/hooks/approval-management/useModuleApprovalAuditActivity";
import type { DeliveryReceiptActionMode } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { DeliveryReceiptDetailsForm } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptContent";
import { DeliveryReceiptFormHeader } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptPageHeader";
import { DeliveryReceiptEntrySection } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/entries/DeliveryReceiptEntrySection";
import { DeliveryReceiptNotFound } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/overview/DeliveryReceiptNotFound";
import { openDeliveryReceiptPdf } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/reports/DeliveryReceiptPdf";
import { DeliveryReceiptReportPreview } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/reports/DeliveryReceiptReportPreview";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { SalesOrderApprovedStatus, SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { useSalesInvoiceStore } from "@gr8books/frontend/products/books/hooks/sales/sales-invoice/useSalesInvoice";
import { useSalesQuotationStore } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotation";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import { compareSalesFlowSources } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { formatSalesQuotationMoney, getSalesQuotationTotals } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { DeliveryReceiptFileAttachmentFields } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFileAttachmentFields";
import { DeliveryReceiptFulfillmentSummary } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFulfillmentSummary";
import { DeliveryReceiptNextAction } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptNextAction";
import {
  calculateDeliveryReceiptTotalQuantity,
  formatDeliveryReceiptDate,
  formatDeliveryReceiptQuantity,
  resolveDeliveryReceiptPartyAddresses,
  SalesOrderReservingDeliveryReceiptStatuses,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import {
  validateDeliveryReceiptNewestSalesOrderPartial,
  validateDeliveryReceiptSalesOrderBalance,
} from "@gr8books/frontend/products/books/validations/inventory/delivery-receipt/DeliveryReceiptValidation";
import {
  findDeliveryReceiptSalesOrders,
  newestDeliveryReceiptSalesOrder,
  resolveDeliveryLineSalesOrder,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptSalesOrderData";
import {
  findDeliveryReceiptsForSalesOrders,
  toDeliveryReceiptTrackerTransactions,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptTrackerData";
import { ReceiptText } from "lucide-react";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";

export function DeliveryReceiptActionPage() {
  const params = useParams<{ recordId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const isReadonly = mode === "view";
  const recordId = typeof params.recordId === "string" ? params.recordId : undefined;
  const [isReportPreviewOpen, setIsReportPreviewOpen] = useState(false);
  const continueToSalesInvoiceRef = useRef(false);
  const { isFetching: salesOrdersAreFetching, orders: salesOrders } = useSalesOrderStore();
  const { invoices: salesInvoices, isLoading: salesInvoicesAreLoading } = useSalesInvoiceStore();
  const { requests: salesQuotations } = useSalesQuotationStore();
  const [sourceSalesOrderId, setSourceSalesOrderId] = useState<string | null>(null);
  const appliedSourceOrderRef = useRef<string | null>(null);
  const receiptForm = useDeliveryReceiptActionForm(mode, recordId, (savedReceipt) => {
    if (continueToSalesInvoiceRef.current) {
      continueToSalesInvoiceRef.current = false;
      const linkedInvoice = salesInvoices.find((invoice) =>
        splitReferenceNumbers(invoice.formValues?.drNo ?? "").includes(savedReceipt.transactionNo),
      );
      const nextStepHref = linkedInvoice
        ? `${SalesInvoiceHref}/view/${linkedInvoice.id}`
        : getSalesInvoiceHrefFromReceipt(savedReceipt.id);
      if (savedReceipt.status === "Posted") {
        router.push(nextStepHref);
      } else {
        showApprovalRequiredToast({
          moduleCode: "DR",
          moduleLabel: "Delivery Receipt",
          documentNo: savedReceipt.transactionNo,
          referenceId: savedReceipt.id,
          returnTo: nextStepHref,
          navigate: router.push,
        });
      }
      return;
    }
    router.replace(`${DeliveryReceiptHref}/view/${savedReceipt.id}`);
  });
  const {
    parties,
    partyOptions,
    projectRecords,
    projectOptions,
    termOptions,
    vehicleTypeOptions,
    canCreateVehicleType,
    pickListHref,
    responsibilityCenterOptions,
    uomOptions,
    vatTypeOptions,
    atcCodeOptions,
    hasNoActiveUnits,
  } = useDeliveryReceiptPageLookups(receiptForm.values);
  const copySalesOrderRef = useRef(receiptForm.copyFromSources);
  const copyFromRecords = useMemo<AppCopyFromRecord[]>(() => {
    // Multi-SO DR: every approved SO with open qty is listed. Applying enforces FIFO: older open SOs of the
    // customer must be copied together (only the newest SO on the DR may stay partial).
    const salesOrderRecords = salesOrders
      .filter((order) => order.status === SalesOrderApprovedStatus && order.items.some((item) => Number(item.quantity) > (item.deliveredQuantity ?? 0) + 0.000001))
      .sort(compareSalesFlowSources)
      .map((order) => ({
        documentDate: order.prDate,
        id: `sales-order:${order.id}`,
        partyName: order.partyName,
        source: "Sales Order",
        sourceNo: order.transNo,
      }));
    return salesOrderRecords;
  }, [salesOrders]);
  // A DR can deliver many SOs (soNo "SO-1, SO-2", oldest first). referencedOrder = newest SO (DR header SO).
  const referencedOrders = useMemo(
    () => findDeliveryReceiptSalesOrders(receiptForm.values.soNo, salesOrders),
    [receiptForm.values.soNo, salesOrders],
  );
  const referencedOrder = useMemo(() => newestDeliveryReceiptSalesOrder(referencedOrders), [referencedOrders]);
  // Every DR of the same SO(s), this DR included: the DR workflow step lists them all.
  const deliveryReceiptTransactions = useMemo(
    () => toDeliveryReceiptTrackerTransactions(findDeliveryReceiptsForSalesOrders(receiptForm.receipts, referencedOrders.map((order) => order.transNo))),
    [receiptForm.receipts, referencedOrders],
  );
  const sourceOrderDiscount = referencedOrders.reduce((total, order) => total + getSalesQuotationTotals({ items: order.items }).discountAmount, 0);
  const referencedQuotation = useMemo(
    () => salesQuotations.find((quotation) => quotation.transNo === referencedOrder?.referenceNo),
    [referencedOrder?.referenceNo, salesQuotations],
  );
  const linkedInvoice = salesInvoices.find((invoice) =>
    splitReferenceNumbers(invoice.formValues?.drNo ?? "").includes(receiptForm.values.transactionNo),
  );
  const hasRemainingInvoiceQuantity = receiptForm.values.lineEntries.some((line) => {
    if (!line.itemCode.trim() && !line.name.trim()) return false;
    const invoiced = salesInvoices
      .filter((invoice) => invoice.status === "Posted" || invoice.status === "Closed")
      .flatMap((invoice) => invoice.formValues?.lineItems ?? [])
      .filter((item) => item.sourceDeliveryReceiptLineId === line.id ||
        (!item.sourceDeliveryReceiptLineId && item.refNo === receiptForm.values.transactionNo && item.itemCode === line.itemCode && item.uom === line.uom &&
          receiptForm.values.lineEntries.filter((source) => source.itemCode === item.itemCode && source.uom === item.uom).length === 1))
      .reduce((sum, item) => sum + parseMoneyNumberInput(item.quantity), 0);
    return parseMoneyNumberInput(line.quantity) > invoiced + 0.000001;
  });
  // SO entry ids are unique across SOs, so one map covers every SO on the DR.
  const orderedQuantityByLineId = useMemo(
    () => Object.fromEntries(referencedOrders.flatMap((order) => order.items.map((item) => [item.id, item.quantity]))),
    [referencedOrders],
  );
  const previouslyDeliveredQuantityByLineId = useMemo(() => {
    const totals: Record<string, number> = {};
    if (referencedOrders.length === 0) return totals;
    const referencedOrderIds = new Set(referencedOrders.map((order) => order.id));

    for (const receipt of receiptForm.receipts) {
      if (
        receipt.id === recordId ||
        // Every non-cancelled DR reserves SO qty, drafts included (same rule as the backend balance check).
        !SalesOrderReservingDeliveryReceiptStatuses.includes(String(receipt.status))
      ) {
        continue;
      }
      const receiptOrders = findDeliveryReceiptSalesOrders(receipt.formValues?.soNo || receipt.referenceNo, salesOrders);
      if (!receiptOrders.some((order) => referencedOrderIds.has(order.id))) continue;

      const usedFallbackLineIds = new Set<string>();
      for (const line of receipt.formValues?.lineEntries ?? []) {
        const lineOrder = resolveDeliveryLineSalesOrder(line, receiptOrders);
        if (!lineOrder || !referencedOrderIds.has(lineOrder.id)) continue;
        const orderLine = findSalesOrderLineForDelivery(line, lineOrder.items, usedFallbackLineIds);
        if (!orderLine) continue;
        totals[orderLine.id] = (totals[orderLine.id] ?? 0) + parseMoneyNumberInput(line.quantity);
      }
    }

    return totals;
  }, [receiptForm.receipts, recordId, referencedOrders, salesOrders]);
  // Accounting-Only DR (2026-11-20): no warehouse stock lookup; rows only carry SO quantity controls.
  const deliveryRows = useMemo(() => {
    const lines = receiptForm.values.lineEntries;
    if (referencedOrders.length === 0) return lines;

    const usedFallbackLineIds = new Set<string>();
    return lines.map((line) => {
      const lineOrder = resolveDeliveryLineSalesOrder(line, referencedOrders);
      const orderLine = lineOrder ? findSalesOrderLineForDelivery(line, lineOrder.items, usedFallbackLineIds) : undefined;
      if (!lineOrder || !orderLine) return { ...line, salesOrderQuantity: "", remainingQuantity: "" };

      return {
        ...line,
        sourceSalesOrderId: lineOrder.id,
        sourceSalesOrderNo: lineOrder.transNo,
        sourceSalesOrderEntryId: orderLine.id,
        salesOrderQuantity: String(orderLine.quantity),
      };
    });
  }, [receiptForm.values.lineEntries, referencedOrders]);
  const deliveryQuantityTotals = useMemo(() => {
    const currentDeliveredByLineId = new Map<string, number>();
    for (const line of deliveryRows) {
      const lineId = line.sourceSalesOrderEntryId;
      if (lineId) {
        currentDeliveredByLineId.set(
          lineId,
          (currentDeliveredByLineId.get(lineId) ?? 0) + parseMoneyNumberInput(line.quantity),
        );
      }
    }

    const totalOrdered = Object.values(orderedQuantityByLineId).reduce((total, quantity) => total + quantity, 0);
    const totalRemaining = Object.entries(orderedQuantityByLineId).reduce(
      (total, [lineId, ordered]) =>
        total + Math.max(ordered - (previouslyDeliveredQuantityByLineId[lineId] ?? 0) - (currentDeliveredByLineId.get(lineId) ?? 0), 0),
      0,
    );

    const totalCurrentRemaining = Object.entries(orderedQuantityByLineId).reduce(
      (total, [lineId, ordered]) => total + Math.max(ordered - (previouslyDeliveredQuantityByLineId[lineId] ?? 0), 0),
      0,
    );
    const totalPreviouslyDelivered = Object.keys(orderedQuantityByLineId).reduce(
      (total, lineId) => total + (previouslyDeliveredQuantityByLineId[lineId] ?? 0),
      0,
    );
    const totalThisDelivery = calculateDeliveryReceiptTotalQuantity(deliveryRows);
    const isOverDelivered = Object.entries(orderedQuantityByLineId).some(
      ([lineId, ordered]) => ordered - (previouslyDeliveredQuantityByLineId[lineId] ?? 0) - (currentDeliveredByLineId.get(lineId) ?? 0) < -0.000001,
    );

    return { totalOrdered, totalRemaining, totalCurrentRemaining, totalPreviouslyDelivered, totalThisDelivery, isOverDelivered };
  }, [deliveryRows, orderedQuantityByLineId, previouslyDeliveredQuantityByLineId]);
  const submitReceipt = () => {
    const balance = validateDeliveryReceiptSalesOrderBalance(deliveryRows, orderedQuantityByLineId, previouslyDeliveredQuantityByLineId);
    return receiptForm.submitReceipt(
      balance.isValid
        ? validateDeliveryReceiptNewestSalesOrderPartial(deliveryRows, referencedOrders, previouslyDeliveredQuantityByLineId)
        : balance,
    );
  };
  const approvalAuditActivity = useModuleApprovalAuditActivity("DR", "Delivery Receipt", recordId);

  function selectParty(partyCode: string) {
    const party = parties.find((record) => record.partyCodeNo === partyCode || getPartyDisplayName(record) === partyCode);
    const option = partyOptions.find((record) => record.value === partyCode);
    const partyName = party ? getPartyDisplayName(party) : (option?.name ?? partyCode);

    receiptForm.updateField("vceCode", party?.partyCodeNo ?? partyCode);
    receiptForm.updateField("vceName", partyName);
    if (party) {
      const { shipToAddress, billingAddress } = resolveDeliveryReceiptPartyAddresses(party);
      receiptForm.updateField("address", shipToAddress);
      receiptForm.updateField("billingAddress", billingAddress);
      receiptForm.updateField("contactPerson", party.contactPerson);
      receiptForm.updateField("contactNo", party.contactNo);
    } else if (!partyCode) {
      receiptForm.updateField("address", "");
      receiptForm.updateField("billingAddress", "");
      receiptForm.updateField("contactPerson", "");
      receiptForm.updateField("contactNo", "");
    }
  }

  function selectProject(projectName: string) {
    const project = projectRecords.find((record) => record.projectName.toLowerCase() === projectName.toLowerCase());
    const option = projectOptions.find((record) => record.value === projectName);
    receiptForm.updateField("projectName", projectName);
    receiptForm.updateField("projectRef", project?.projectCode ?? option?.label ?? "");
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code !== "SI") {
      if (step.href) router.push(step.href);
      return;
    }

    if (mode === "view" && recordId) {
      if (salesInvoicesAreLoading) return;
      const nextStepHref = hasRemainingInvoiceQuantity || !linkedInvoice
        ? getSalesInvoiceHrefFromReceipt(recordId)
        : `${SalesInvoiceHref}/view/${linkedInvoice.id}`;
      if (receiptForm.values.status === "Posted") {
        router.push(nextStepHref);
      } else {
        showApprovalRequiredToast({
          moduleCode: "DR",
          moduleLabel: "Delivery Receipt",
          documentNo: receiptForm.values.transactionNo,
          referenceId: recordId,
          returnTo: nextStepHref,
          navigate: router.push,
        });
      }
      return;
    }

    if (salesInvoicesAreLoading) return;
    continueToSalesInvoiceRef.current = true;
    await submitReceipt();
    // Validation or persistence failures don't invoke the save callback.
    continueToSalesInvoiceRef.current = false;
  }

  useEffect(() => {
    setSourceSalesOrderId(new URLSearchParams(window.location.search).get("sourceSalesOrderId"));
  }, []);

  useEffect(() => {
    if (mode !== "add" || !sourceSalesOrderId || salesOrdersAreFetching || receiptForm.areReceiptsLoading || appliedSourceOrderRef.current === sourceSalesOrderId) return;
    const order = salesOrders.find((record) => record.id === sourceSalesOrderId);
    if (!order) {
      appliedSourceOrderRef.current = sourceSalesOrderId;
      toast.error("The selected Sales Order could not be found.");
      return;
    }
    if (order.status !== SalesOrderApprovedStatus) {
      appliedSourceOrderRef.current = sourceSalesOrderId;
      showApprovalRequiredToast({
        moduleCode: "SO",
        moduleLabel: "Sales Order",
        documentNo: order.transNo,
        referenceId: order.id,
        returnTo: `${DeliveryReceiptHref}/add?sourceSalesOrderId=${encodeURIComponent(order.id)}`,
        navigate: router.push,
      });
      return;
    }
    appliedSourceOrderRef.current = sourceSalesOrderId;
    copySalesOrderRef.current([`sales-order:${order.id}`], salesOrders, receiptForm.receipts, parties);
  }, [mode, parties, salesOrders, salesOrdersAreFetching, receiptForm.areReceiptsLoading, receiptForm.receipts, sourceSalesOrderId]);

  if (receiptForm.isRecordMissing) {
    return <DeliveryReceiptNotFound />;
  }

  if (receiptForm.isLoading) return null;

  return (
    <>
      <section className="grid gap-5">
        <DeliveryReceiptFormHeader
          copyFromRecords={copyFromRecords}
          mode={mode}
          onCopyFrom={(recordIds) => receiptForm.copyFromSources(recordIds, salesOrders, receiptForm.receipts, parties)}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={receiptForm.values}
          onSubmit={() => void submitReceipt()}
        />
        <ModuleTransactionTracker
          currentStep="DR"
          onStepClick={handleTrackerStepClick}
          steps={[
            {
              code: "SQ",
              label: "Sales Quotation",
              documentNo: referencedQuotation?.transNo || referencedOrder?.referenceNo || undefined,
              href: referencedQuotation ? `${SalesQuotationHref}/view/${referencedQuotation.id}` : undefined,
            },
            {
              code: "SO",
              label: "Sales Order",
              documentNo: receiptForm.values.soNo || undefined,
              href: referencedOrder ? `${SalesOrderHref}/view/${referencedOrder.id}` : SalesOrderHref,
            },
            {
              code: "DR",
              label: "Delivery Receipt",
              documentNo: receiptForm.values.transactionNo,
              href: recordId ? `${DeliveryReceiptHref}/view/${recordId}` : undefined,
              transactions: deliveryReceiptTransactions,
            },
            {
              code: "SI",
              label: "Sales Invoice",
              documentNo: linkedInvoice?.invoiceNo,
              href: linkedInvoice ? `${SalesInvoiceHref}/view/${linkedInvoice.id}` : SalesInvoiceHref,
            },
            {
              code: "RECEIPTS",
              label: "Receipts",
              documentNo: "Choose",
              dropdownItems: ([
                ["CR", "Collection Receipt", CollectionReceiptHref],
                ["OR", "Official Receipt", OfficialReceiptHref],
                ["AR", "Acknowledgement Receipt", AcknowledgementReceiptHref],
                ["PVR", "Provisional Receipt", ProvisionalReceiptHref],
              ] as const).map(([, label, href]) => ({ type: "link" as const, icon: ReceiptText, label: `Create ${label}`, href: `${href}/add` })),
            },
          ]}
        />
        <div className="grid min-w-0 gap-5 xl:grid-cols-3">
          <TransactionSection number={1} title="Customer & Billing Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <DeliveryReceiptDetailsForm
                isReadonly={isReadonly}
                partyOptions={partyOptions}
                projectOptions={projectOptions}
                onSelectParty={selectParty}
                onSelectProject={selectProject}
                section="customer"
                values={receiptForm.values}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </TransactionSection>
          <TransactionSection number={2} title="Delivery Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <DeliveryReceiptDetailsForm
                isReadonly={isReadonly}
                isTransactionNumberReadonly={receiptForm.isTransactionNumberReadonly}
                section="delivery"
                values={receiptForm.values}
                termOptions={termOptions}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </TransactionSection>
          <TransactionSection number={3} title="Vehicle & Logistics" collapsible flush>
            <div className="p-3 sm:p-4">
              <DeliveryReceiptDetailsForm
                isReadonly={isReadonly}
                section="logistics"
                values={receiptForm.values}
                vehicleTypeOptions={vehicleTypeOptions}
                canCreateVehicleType={canCreateVehicleType}
                responsibilityCenterOptions={responsibilityCenterOptions}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </TransactionSection>
        </div>
        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[3fr_2fr]">
        <ModuleReferenceTable
          number={4}
          title="Reference Information"
          layout="referenceType"
          matchDataEntrySizing
          collapsible
          rows={[
            ...(referencedOrder?.referenceNo
              ? [
                  {
                    moduleRefNo: referencedOrder.referenceNo,
                    sourceModule: "Sales Quotation",
                    referenceDate: formatReferenceDate(referencedQuotation?.prDate),
                    onView: referencedQuotation
                      ? () => router.push(`${SalesQuotationHref}/view/${referencedQuotation.id}`)
                      : undefined,
                  },
                ]
              : []),
            // One row per Sales Order on the DR (a DR can deliver many SOs).
            ...(referencedOrders.length
              ? referencedOrders.map((order) => ({
                  moduleRefNo: order.transNo,
                  sourceModule: "Sales Order",
                  referenceDate: formatReferenceDate(order.prDate),
                  onView: () => router.push(`${SalesOrderHref}/view/${order.id}`),
                }))
              : receiptForm.values.soNo
                ? [{ moduleRefNo: receiptForm.values.soNo, sourceModule: "Sales Order", referenceDate: undefined, onView: undefined }]
                : []),
            ...(receiptForm.values.plNo.trim()
              ? [
                  {
                    moduleRefNo: receiptForm.values.plNo.trim(),
                    sourceModule: "Pick List",
                    onView: pickListHref ? () => router.push(pickListHref) : undefined,
                  },
                ]
              : []),
          ]}
        />
        <DeliveryReceiptFulfillmentSummary
          hasSalesOrder={Boolean(referencedOrder)}
          orderedQuantity={deliveryQuantityTotals.totalOrdered}
          previouslyDeliveredQuantity={deliveryQuantityTotals.totalPreviouslyDelivered}
          thisDeliveryQuantity={deliveryQuantityTotals.totalThisDelivery}
          remainingQuantity={deliveryQuantityTotals.totalRemaining}
          isOverDelivered={deliveryQuantityTotals.isOverDelivered}
        />
        </div>
        <TransactionSection number={6} title="Delivery Details" collapsible flush>
          {hasNoActiveUnits ? (
            <p role="status" className="px-4 pt-3 text-sm text-darknavy/60">
              No active units of measurement are available. Add an active unit to choose a UOM.
            </p>
          ) : null}
          <DeliveryReceiptEntrySection
            entryView="delivery"
            isReadonly={isReadonly}
            accountingRows={receiptForm.values.accountingEntries}
            rows={deliveryRows}
            onAccountingRowsChange={receiptForm.updateAccountingEntries}
            onRowsChange={receiptForm.updateLineEntries}
            partyOptions={partyOptions}
            responsibilityCenterOptions={responsibilityCenterOptions}
            uomOptions={uomOptions}
            orderedQuantityByLineId={orderedQuantityByLineId}
            previouslyDeliveredQuantityByLineId={previouslyDeliveredQuantityByLineId}
            vatTypeOptions={vatTypeOptions}
            atcCodeOptions={atcCodeOptions}
          />
        </TransactionSection>
        <div className="grid min-w-0 gap-5 xl:grid-cols-[1fr_1.4fr_1fr]">
          <TransactionTotalsSummary
            number={7}
            title="Quantity Summary"
            rows={[
              { label: "Total Ordered Qty (SO)", value: formatDeliveryReceiptQuantity(deliveryQuantityTotals.totalOrdered, { showZero: true }) },
              { label: "Total Previously Delivered Qty", value: formatDeliveryReceiptQuantity(deliveryQuantityTotals.totalPreviouslyDelivered, { showZero: true }) },
              { label: "Total This Delivery Qty", value: formatDeliveryReceiptQuantity(deliveryQuantityTotals.totalThisDelivery, { showZero: true }) },
              ...(sourceOrderDiscount > 0 && referencedOrder
                ? [{ label: "Source SO discount (reference)", value: formatSalesQuotationMoney(sourceOrderDiscount, referencedOrder.currency) }]
                : []),
            ]}
            totalLabel="Total Remaining Qty"
            totalValue={formatDeliveryReceiptQuantity(deliveryQuantityTotals.totalRemaining, { showZero: true })}
          />
          <TransactionSection number={8} title="Attachments, Approval & Audit" flush collapsible>
            <ModuleApprovalAuditPanel
              compact
              currentApprover={receiptForm.values.status === "For Approval" ? "Pending approver" : "-"}
              approvalLevel={receiptForm.values.status === "For Approval" ? "Level 1" : "-"}
              remarks={receiptForm.values.remarks}
              approvalHistory={approvalAuditActivity.approvalHistory}
              auditTrail={recordId
                ? approvalAuditActivity.auditTrail
                : [{ label: "Not saved", detail: "Audit events will appear after this receipt is saved." }]}
              auditTrailTotalCount={approvalAuditActivity.auditTrailTotalCount}
              auditTrailHref={`${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Delivery Receipt")}&dateRange=all`}
              attachments={
                <DeliveryReceiptFileAttachmentFields
                  attachments={receiptForm.values.attachments ?? []}
                  isReadonly={isReadonly}
                  onAttachmentsChange={(attachments) => receiptForm.updateField("attachments", attachments)}
                />
              }
            />
          </TransactionSection>
          <DeliveryReceiptNextAction
            isDisabled={salesInvoicesAreLoading}
            onCreateSalesInvoice={() => void handleTrackerStepClick({ code: "SI" })}
          />
        </div>
      </section>
      <DeliveryReceiptReportPreview
        isOpen={isReportPreviewOpen}
        values={receiptForm.values}
        onClose={() => setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openDeliveryReceiptPdf(receiptForm.values)}
      />
    </>
  );
}

function getSalesInvoiceHrefFromReceipt(receiptId: string) {
  const query = new URLSearchParams({ sourceDeliveryReceiptId: receiptId });
  return `${SalesInvoiceHref}/add?${query.toString()}`;
}

function formatReferenceDate(value?: string) {
  return value && !Number.isNaN(new Date(value).getTime()) ? formatDeliveryReceiptDate(value) : undefined;
}

function splitReferenceNumbers(value: string) {
  return value.split(/[,;]/).map((referenceNo) => referenceNo.trim()).filter(Boolean);
}

function getModeFromPathname(pathname: string): DeliveryReceiptActionMode {
  if (pathname.includes("/view/")) {
    return "view";
  }

  if (pathname.includes("/edit/")) {
    return "edit";
  }

  return "add";
}

function findSalesOrderLineForDelivery(
  deliveryLine: { sourceSalesOrderEntryId?: string; itemCode: string; name: string; uom: string },
  orderLines: SalesOrderRecord["items"],
  usedFallbackLineIds: Set<string>,
) {
  const directMatch = orderLines.find((line) => line.id === deliveryLine.sourceSalesOrderEntryId);
  if (directMatch) return directMatch;

  const itemCode = deliveryLine.itemCode.trim().toLowerCase();
  const itemName = deliveryLine.name.trim().toLowerCase();
  const uom = deliveryLine.uom.trim().toLowerCase();
  if (!itemCode && !itemName) return undefined;

  const candidates = orderLines.filter((line) => {
    if (usedFallbackLineIds.has(line.id)) return false;
    const sameCode = itemCode && line.itemCode.trim().toLowerCase() === itemCode;
    const sameName = itemName && line.itemName.trim().toLowerCase() === itemName;
    return Boolean((sameCode || sameName) && (!uom || line.uom.trim().toLowerCase() === uom));
  });
  const match = candidates[0];
  if (match) usedFallbackLineIds.add(match.id);
  return match;
}
