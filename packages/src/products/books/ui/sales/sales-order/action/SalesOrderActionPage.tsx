"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesOrderApprovedStatus, SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { ItemActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { PartyInformationActiveStatus } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { DiscountMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/discount-maintenance/DiscountMaintenanceConstants";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { useSalesOrderActionPage } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrderActionPage";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { SalesOrderEntrySection } from "@gr8books/frontend/products/books/ui/sales/sales-order/entries/SalesOrderEntrySection";
import { SalesOrderReportPreview } from "@gr8books/frontend/products/books/ui/sales/sales-order/reports/SalesOrderReportPreview";
import { SalesOrderDetailsFields } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderDetailsFields";
import { SalesOrderActionHeader } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderActionHeader";
import { SalesOrderNotFound } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderNotFound";
import { SalesOrderFileAttachmentFields } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderFileAttachmentFields";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { useDiscountMaintenanceControllerFindOptionsByTypeV1 } from "@gr8books/frontend/shared/generated/api/discount-maintenance/discount-maintenance";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import {
  formatSalesQuotationMoney,
  getSalesQuotationTotals,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { ReceiptText } from "lucide-react";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { toDeliveryReceiptTrackerTransactions } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptTrackerData";
import { splitDeliveryReceiptSalesOrderNos } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptSalesOrderData";

export function SalesOrderActionPage() {
  const page = useSalesOrderActionPage();
  const { isFetching: receiptsAreFetching, isLoading: receiptsAreLoading, receipts } = useDeliveryReceiptStore();
  const router = useRouter();
  const partyStore = usePartyManagementStore();
  const parties = partyStore.records;
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const sellableItems = useItemManagementStore(selectSellableItems);
  const { data: salesDiscountLookup } = useDiscountMaintenanceControllerFindOptionsByTypeV1("SALES");
  const salesDiscountOptions = useMemo<Discount[]>(
    () => (salesDiscountLookup?.discounts ?? []).map((discount) => ({
      id: discount.id,
      name: discount.name,
      description: "",
      type: "Sales",
      discountType: discount.valueType === "FIXED" ? "Fixed" : "Percentage",
      amount: Number(discount.value),
      status: DiscountMaintenanceStatuses.Active,
    })),
    [salesDiscountLookup?.discounts],
  );
  const [showPreview, setShowPreview] = useState(false);
  const totals = getSalesQuotationTotals({ items: page.values.items });
  const sourceQuotation = page.allQuotations.find((quotation) =>
    page.values.sourceQuotationId
      ? quotation.id === page.values.sourceQuotationId
      : quotation.transNo === page.values.referenceNo && quotation.branchUnitId === page.existingOrder?.branchUnitId,
  );
  // A DR can list many SOs ("SO-1, SO-2") and one SO can have many DRs.
  const orderReceipts = receipts.filter((receipt) =>
    Boolean(page.values.transNo) && splitDeliveryReceiptSalesOrderNos(receipt.formValues?.soNo || receipt.referenceNo).includes(page.values.transNo),
  );
  const orderReceiptTransactions = toDeliveryReceiptTrackerTransactions(orderReceipts);
  const linkedReceipt = orderReceipts.find((receipt) => receipt.transactionNo === orderReceiptTransactions.at(-1)?.documentNo);
  const quantityLimits = new Map((page.existingOrder?.items ?? page.copiedItems).map((item) => [item.id, Number(item.quantity)]));
  const quotedQuantities = new Map(
    page.values.items.flatMap((item) => {
      const source = sourceQuotation?.items.find((entry) =>
        item.sourceQuotationEntryId
          ? entry.id === item.sourceQuotationEntryId
          : entry.itemId === item.itemId && entry.itemCode === item.itemCode && entry.uom === item.uom,
      );
      return source ? [[item.id, Number(source.quantity)] as const] : [];
    }),
  );
  const remainingByQuotationLine = new Map(
    (sourceQuotation?.items ?? []).map((source) => {
      const allocated = page.orders
        .filter((order) =>
          order.id !== page.existingOrder?.id && !["cancelled", "canceled"].includes(order.status.toLowerCase()) &&
          (order.sourceQuotationId === sourceQuotation?.id || (!order.sourceQuotationId && order.referenceNo === sourceQuotation?.transNo && order.branchUnitId === sourceQuotation?.branchUnitId)),
        )
        .flatMap((order) => order.items)
        .filter((line) => line.sourceQuotationEntryId === source.id || (!line.sourceQuotationEntryId && line.itemId === source.itemId && line.itemCode === source.itemCode && line.uom === source.uom))
        .reduce((sum, line) => sum + Number(line.quantity), 0);
      const current = page.values.items
        .filter((line) => line.sourceQuotationEntryId === source.id || (!line.sourceQuotationEntryId && line.itemId === source.itemId && line.itemCode === source.itemCode && line.uom === source.uom))
        .reduce((sum, line) => sum + Number(line.quantity), 0);
      return [source.id, Math.max(0, Number(source.quantity) - allocated - current)] as const;
    }),
  );
  const remainingQuantities = new Map(
    page.values.items.flatMap((item) => {
      const sourceId = item.sourceQuotationEntryId ?? sourceQuotation?.items.find((source) => source.itemId === item.itemId && source.itemCode === item.itemCode && source.uom === item.uom)?.id;
      const remaining = sourceId ? remainingByQuotationLine.get(sourceId) : undefined;
      return remaining === undefined ? [] : [[item.id, remaining] as const];
    }),
  );
  const deliveredQuantities = new Map(
    (page.existingOrder?.items ?? [])
      .filter((item) => item.deliveredQuantity !== undefined)
      .map((item) => [item.id, item.deliveredQuantity ?? 0]),
  );
  const totalOrderQuantity = page.values.items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const totalQuotationQuantity = sourceQuotation?.items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const totalRemainingQuantity = totalQuotationQuantity === undefined ? undefined : [...remainingByQuotationLine.values()].reduce((sum, quantity) => sum + quantity, 0);
  const totalDeliveredQuantity = [...deliveredQuantities.values()].reduce((sum, quantity) => sum + quantity, 0);
  const hasPostedDeliveryReceipt = page.existingOrder?.hasPostedDeliveryReceipt === true;  const partyOptions = useMemo(() => {
    const options = parties
      .filter((party) => party.status === PartyInformationActiveStatus && party.partyCodeNo.trim())
      .map((party) => ({
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        selectedDetails: party.partyCodeNo,
        value: party.partyCodeNo,
      }));

    if (page.values.partyCode && !options.some((option) => option.value === page.values.partyCode)) {
      options.unshift({
        label: page.values.partyCode,
        name: page.values.partyName || page.values.partyCode,
        selectedDetails: page.values.partyCode,
        value: page.values.partyCode,
      });
    }

    return options;
  }, [parties, page.values.partyCode, page.values.partyName]);

  function selectParty(partyCode: string, partyName: string, createdParty?: PartyInformationRecord) {
    const party = createdParty ?? parties.find((record) => record.partyCodeNo === partyCode);
    const address = party?.addresses.find((item) => item.isBilling) ?? party?.addresses.find((item) => item.isDefault) ?? party?.address;

    page.updateField("partyCode", partyCode);
    page.updateField("partyName", partyName);
    page.updateField(
      "partyAddress",
      address
        ? [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
            .map((part) => part.trim())
            .filter(Boolean)
            .join(", ")
        : "",
    );
    page.updateField("contactPerson", party?.contactPerson ?? "");
    page.updateField("contactNo", party?.contactNo ?? "");
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code !== "DR") {
      if (step.href) router.push(step.href);
      return;
    }
    if (receiptsAreLoading || receiptsAreFetching) {
      toast("Delivery Receipts are still loading. Please try again in a moment.");
      return;
    }
    const order = page.isReadonly ? page.existingOrder : await page.save(false);
    if (!order) return;
    const linkedReceipt = receipts.find((receipt) => splitDeliveryReceiptSalesOrderNos(receipt.formValues?.soNo || receipt.referenceNo).includes(order.transNo));
    const hasRemainingDelivery = order.items.some((item) => Number(item.quantity) > (item.deliveredQuantity ?? 0));
    const nextStepHref = hasRemainingDelivery || !linkedReceipt
      ? `${DeliveryReceiptHref}/add?sourceSalesOrderId=${encodeURIComponent(order.id)}`
      : `${DeliveryReceiptHref}/view/${linkedReceipt.id}`;
    if (order.status === SalesOrderApprovedStatus) {
      router.push(nextStepHref);
      return;
    }
    showApprovalRequiredToast({
      moduleCode: "SO",
      moduleLabel: "Sales Order",
      documentNo: order.transNo,
      referenceId: order.id,
      returnTo: nextStepHref,
      navigate: router.push,
    });
  }

  if (page.needsRecord && !page.isLoading && !page.existingOrder) {
    return <SalesOrderNotFound />;
  }

  if (page.needsRecord && page.isLoading && !page.existingOrder) {
    return <div className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm text-slate-500">Loading sales order…</div>;
  }

  return (
    <section className="grid gap-5">
      <SalesOrderActionHeader page={page} isPreviewOpen={showPreview} onTogglePreview={() => setShowPreview((current) => !current)} />
      <ModuleTransactionTracker
        currentStep="SO"
        onStepClick={handleTrackerStepClick}
        steps={[
          {
            code: "SQ",
            label: "Sales Quotation",
            documentNo: page.values.referenceNo || undefined,
            href: sourceQuotation ? `${SalesQuotationHref}/view/${sourceQuotation.id}` : SalesQuotationHref,
          },
          {
            code: "SO",
            label: "Sales Order",
            documentNo: page.values.transNo,
            href: page.existingOrder ? `${SalesOrderHref}/view/${page.existingOrder.id}` : undefined,
          },
          {
            code: "DR",
            label: "Delivery Receipt",
            documentNo: linkedReceipt?.transactionNo,
            href: linkedReceipt ? `${DeliveryReceiptHref}/view/${linkedReceipt.id}` : DeliveryReceiptHref,
            transactions: orderReceiptTransactions,
          },
          { code: "SI", label: "Sales Invoice" },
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
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <TransactionSection number={1} title="Customer Information" collapsible>
          <SalesOrderDetailsFields
            section="customer"
            isReadonly={page.isReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onAddParty={
              !page.isReadonly && partyStore.permissions.canCreate && !page.values.referenceNo
                ? () => setIsPartyDrawerOpen(true)
                : undefined
            }
            onUpdateField={page.updateField}
          />
        </TransactionSection>
        <TransactionSection number={2} title="Order Information" collapsible>
          <SalesOrderDetailsFields
            section="order"
            isReadonly={page.isReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onUpdateField={page.updateField}
          />
        </TransactionSection>
      </div>
      <ModuleReferenceTable
        number={3}
        collapsible
        rows={
          page.values.referenceNo
            ? [
                {
                  moduleRefNo: page.values.referenceNo,
                  sourceModule: "Sales Quotation",
                  referenceDate: sourceQuotation?.prDate,
                  onView: sourceQuotation ? () => router.push(`${SalesQuotationHref}/view/${sourceQuotation.id}`) : undefined,
                },
              ]
            : []
        }
      />
      <TransactionSection number={4} title="Order Items" collapsible flush>
        {hasPostedDeliveryReceipt ? (
          <p className="px-4 pt-3 text-sm text-darknavy/60">Order items are locked after a Delivery Receipt is posted.</p>
        ) : null}
        <SalesOrderEntrySection
          canEditDiscount={page.canEditDiscount}
          deliveredQuantities={deliveredQuantities}          error={page.errors.items}
          isQuotationLinked={Boolean(page.values.referenceNo)}
          quantityLimits={page.values.referenceNo ? quantityLimits : new Map()}
          quotedQuantities={quotedQuantities}
          remainingQuantities={remainingQuantities}
          isReadonly={page.isReadonly || hasPostedDeliveryReceipt}
          itemOptions={sellableItems}
          discountOptions={salesDiscountOptions}
          rows={page.values.items}
          onRowsChange={(items) => page.updateField("items", items)}
        />
      </TransactionSection>
      <TransactionTotalsSummary
        customizationKey="sales-order:visible-totals"
        number={5}
        title="Sales Order Totals"
        rowOptions={["Gross Amount", "Discount", "Net of VAT", "VAT"]}
        summaryAside={
          <dl className="grid w-fit content-start justify-self-end grid-cols-[auto_auto] gap-x-8 gap-y-2 text-sm tabular-nums text-darknavy">
            {totalQuotationQuantity === undefined ? null : (
              <>
                <dt>SQ Quantity</dt>
                <dd className="text-right">{formatQuantity(totalQuotationQuantity)}</dd>
                <dt>Remaining Quantity</dt>
                <dd className="text-right">{formatQuantity(totalRemainingQuantity ?? 0)}</dd>
              </>
            )}
            <dt>SO Quantity</dt>
            <dd className="text-right">{formatQuantity(totalOrderQuantity)}</dd>
            {page.existingOrder ? (
              <>
                <dt>Delivered Quantity</dt>
                <dd className="text-right">{formatQuantity(totalDeliveredQuantity)}</dd>              </>
            ) : null}
          </dl>
        }
        rows={[
          { label: "Gross Amount", value: formatSummaryMoney(totals.grossAmount, page.values.currency) },
          ...(totals.discountAmount > 0
            ? [{ label: "Discount", value: formatSummaryMoney(totals.discountAmount, page.values.currency, true) }]
            : []),
          { label: "Net of VAT", value: formatSummaryMoney(totals.netOfVatAmount, page.values.currency) },
          { label: "VAT", value: formatSummaryMoney(totals.vatAmount, page.values.currency) },
        ]}
        totalLabel="Total SO Amount"
        totalValue={formatSummaryMoney(totals.netAmount + totals.ewtAmount, page.values.currency)}
      />
      <SalesDocumentSupportSections
        number={6}
        apiPath="/sales/sales-order"
        recordId={page.existingOrder?.id}
        status={page.values.status}
        attachments={
          <SalesOrderFileAttachmentFields
            attachments={page.values.attachments ?? []}
            isReadonly={page.isReadonly}
            onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
          />
        }
      />
      <SalesOrderReportPreview isOpen={showPreview} onClose={() => setShowPreview(false)} record={page.previewRecord} />
      {isPartyDrawerOpen ? (
        <PartyManagementDrawer
          isOpen
          isPending={partyStore.isMutating}
          records={parties}
          suggestedPartyType="Customer"
          onAddRecord={partyStore.addRecord}
          onClose={() => setIsPartyDrawerOpen(false)}
          onCreateParty={(party) => {
            selectParty(party.partyCodeNo, getPartyDisplayName(party), party);
            setIsPartyDrawerOpen(false);
          }}
        />
      ) : null}
    </section>
  );
}

function selectSellableItems({ items }: { items: ItemRecord[] }) {
  return items.filter((item) => item.status === ItemActiveStatus && item.sellable);
}

function formatSummaryMoney(amount: number, currency: string, isDeduction = false) {
  if (amount === 0) return "";
  return formatSalesQuotationMoney(isDeduction ? -Math.abs(amount) : amount, currency);
}

function formatQuantity(quantity: number) {
  return quantity.toLocaleString("en-US", { maximumFractionDigits: 6 });
}
