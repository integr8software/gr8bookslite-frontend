"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchWarehouseInventoryStock } from "@gr8books/frontend/products/books/services/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockApi";
import { WarehouseInventoryStockQueryKeys } from "@gr8books/frontend/products/books/services/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockQueryKeys";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import { compareSalesFlowSources, earlierOpenSource } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { formatSalesQuotationMoney, getSalesQuotationTotals } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { WorkspaceAuditLogsHref } from "@gr8books/frontend/platform/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { DeliveryReceiptFileAttachmentFields } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFileAttachmentFields";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import {
  calculateDeliveryReceiptTotalQuantity,
  formatDeliveryReceiptQuantity,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { ReceiptText } from "lucide-react";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";

export function DeliveryReceiptActionPage() {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const stockQuery = useQuery({ queryKey: [...WarehouseInventoryStockQueryKeys.list(), companyId], queryFn: fetchWarehouseInventoryStock, enabled: companyId !== null });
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
    warehouseOptions,
    termOptions,
    responsibilityCenterOptions,
    uomOptions,
    vatTypeOptions,
    atcCodeOptions,
    hasNoActiveUnits,
  } = useDeliveryReceiptPageLookups(receiptForm.values);
  const copySalesOrderRef = useRef(receiptForm.copyFromSources);
  const copyFromRecords = useMemo<AppCopyFromRecord[]>(() => {
    const salesOrderRecords = salesOrders
      .filter((order) => order.status === SalesOrderApprovedStatus && order.items.some((item) => Number(item.quantity) > (item.deliveredQuantity ?? 0) + 0.000001) &&
        !earlierOpenSource(salesOrders, order, (candidate) => candidate.status === SalesOrderApprovedStatus &&
          candidate.items.some((item) => Number(item.quantity) > (item.deliveredQuantity ?? 0) + 0.000001)))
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
  const referencedOrder = useMemo(
    () => salesOrders.find((order) => order.transNo === receiptForm.values.soNo),
    [receiptForm.values.soNo, salesOrders],
  );
  const sourceOrderDiscount = referencedOrder ? getSalesQuotationTotals({ items: referencedOrder.items }).discountAmount : 0;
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
  const orderedQuantityByLineId = useMemo(
    () => Object.fromEntries((referencedOrder?.items ?? []).map((item) => [item.id, item.quantity])),
    [referencedOrder],
  );
  const previouslyDeliveredQuantityByLineId = useMemo(() => {
    const totals: Record<string, number> = {};
    const orderItems = referencedOrder?.items ?? [];
    if (!referencedOrder || orderItems.length === 0) return totals;

    for (const receipt of receiptForm.receipts) {
      if (
        receipt.id === recordId ||
        !["Posted", "Approved", "Active", "Closed"].includes(String(receipt.status)) ||
        (receipt.formValues?.soNo || receipt.referenceNo) !== referencedOrder.transNo
      ) {
        continue;
      }

      const usedFallbackLineIds = new Set<string>();
      for (const line of receipt.formValues?.lineEntries ?? []) {
        const orderLine = findSalesOrderLineForDelivery(line, orderItems, usedFallbackLineIds);
        if (!orderLine) continue;
        totals[orderLine.id] = (totals[orderLine.id] ?? 0) + parseMoneyNumberInput(line.quantity);
      }
    }

    return totals;
  }, [receiptForm.receipts, recordId, referencedOrder]);
  const deliveryRows = useMemo(() => {
    const withStock = receiptForm.values.lineEntries.map((line) => {
      const warehouseName = line.warehouse || receiptForm.values.branch;
      const stock = stockQuery.data?.stocks.find((candidate) =>
        (candidate.itemId === line.itemId || candidate.itemCode === line.itemCode) &&
        (candidate.warehouseName === warehouseName || candidate.warehouseCode === warehouseName),
      );
      return { ...line, stockQuantity: stockQuery.data ? String(stock?.onHand ?? 0) : "" };
    });
    if (!referencedOrder) return withStock;

    const usedFallbackLineIds = new Set<string>();
    return withStock.map((line) => {
      const orderLine = findSalesOrderLineForDelivery(line, referencedOrder.items, usedFallbackLineIds);
      if (!orderLine) return { ...line, salesOrderQuantity: "", remainingQuantity: "" };

      return {
        ...line,
        sourceSalesOrderEntryId: orderLine.id,
        salesOrderQuantity: String(orderLine.quantity),
      };
    });
  }, [receiptForm.values.lineEntries, receiptForm.values.branch, referencedOrder, stockQuery.data]);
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

    return { totalOrdered, totalRemaining };
  }, [deliveryRows, orderedQuantityByLineId, previouslyDeliveredQuantityByLineId]);
  const approvalAuditActivity = useModuleApprovalAuditActivity("DR", "Delivery Receipt", recordId);

  function selectParty(partyCode: string) {
    const party = parties.find((record) => record.partyCodeNo === partyCode || getPartyDisplayName(record) === partyCode);
    const option = partyOptions.find((record) => record.value === partyCode);
    const partyName = party ? getPartyDisplayName(party) : (option?.name ?? partyCode);

    receiptForm.updateField("vceCode", party?.partyCodeNo ?? partyCode);
    receiptForm.updateField("vceName", partyName);
    if (party) {
      const address = party.addresses.find((item) => item.isBilling) ?? party.addresses.find((item) => item.isDefault) ?? party.address;
      receiptForm.updateField(
        "address",
        [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
          .map((part) => part.trim())
          .filter(Boolean)
          .join(", "),
      );
      receiptForm.updateField("contactPerson", party.contactPerson);
      receiptForm.updateField("contactNo", party.contactNo);
    } else if (!partyCode) {
      receiptForm.updateField("address", "");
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
    await receiptForm.submitReceipt();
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
    copySalesOrderRef.current([`sales-order:${order.id}`], salesOrders, receiptForm.receipts);
  }, [mode, salesOrders, salesOrdersAreFetching, receiptForm.areReceiptsLoading, receiptForm.receipts, sourceSalesOrderId]);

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
          onCopyFrom={(recordIds) => receiptForm.copyFromSources(recordIds, salesOrders, receiptForm.receipts)}
          onPreview={() => setIsReportPreviewOpen(true)}
          values={receiptForm.values}
          onSubmit={receiptForm.submitReceipt}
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
        <div className="grid min-w-0 gap-5 xl:grid-cols-2">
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
          <TransactionSection number={2} title="Delivery & Truck Information" collapsible flush>
            <div className="p-3 sm:p-4">
              <DeliveryReceiptDetailsForm
                isReadonly={isReadonly}
                isTransactionNumberReadonly={receiptForm.isTransactionNumberReadonly}
                section="delivery"
                values={receiptForm.values}
                warehouseOptions={warehouseOptions}
                termOptions={termOptions}
                responsibilityCenterOptions={responsibilityCenterOptions}
                onUpdateField={receiptForm.updateField}
              />
            </div>
          </TransactionSection>
        </div>
        <ModuleReferenceTable
          number={3}
          collapsible
          rows={[
            ...(referencedOrder?.referenceNo
              ? [
                  {
                    moduleRefNo: referencedOrder.referenceNo,
                    sourceModule: "Sales Quotation",
                    referenceDate: referencedQuotation?.prDate,
                    onView: referencedQuotation
                      ? () => router.push(`${SalesQuotationHref}/view/${referencedQuotation.id}`)
                      : undefined,
                  },
                ]
              : []),
            ...(receiptForm.values.soNo
              ? [
                  {
                    moduleRefNo: receiptForm.values.soNo,
                    sourceModule: "Sales Order",
                    referenceDate: referencedOrder?.prDate,
                    onView: referencedOrder ? () => router.push(`${SalesOrderHref}/view/${referencedOrder.id}`) : undefined,
                  },
                ]
              : []),
          ]}
        />
        <TransactionSection number={4} title="Delivery Details" collapsible flush>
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
            warehouseOptions={warehouseOptions}
            defaultWarehouse={receiptForm.values.branch}
            orderedQuantityByLineId={orderedQuantityByLineId}
            previouslyDeliveredQuantityByLineId={previouslyDeliveredQuantityByLineId}
            vatTypeOptions={vatTypeOptions}
            atcCodeOptions={atcCodeOptions}
          />
        </TransactionSection>
        <TransactionTotalsSummary
          title="Delivery Receipt Totals"
          rows={[
            { label: "Total ordered qty", value: formatDeliveryReceiptQuantity(deliveryQuantityTotals.totalOrdered) },
            { label: "Total quantity for delivery", value: formatDeliveryReceiptQuantity(calculateDeliveryReceiptTotalQuantity(receiptForm.values.lineEntries)) || "0.00" },
            ...(sourceOrderDiscount > 0 && referencedOrder
              ? [{ label: "Source SO discount (reference)", value: formatSalesQuotationMoney(sourceOrderDiscount, referencedOrder.currency) }]
              : []),
          ]}
          totalLabel={receiptForm.values.status === "Posted" ? "Total remaining qty" : "Projected remaining qty"}
          totalValue={formatDeliveryReceiptQuantity(deliveryQuantityTotals.totalRemaining)}
        />
        <TransactionSection number={5} title="Attachments, Approval & Audit" flush collapsible>
          <ModuleApprovalAuditPanel
            compact
            layout="three-column"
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
