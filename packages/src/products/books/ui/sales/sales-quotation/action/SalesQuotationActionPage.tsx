"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FileText, ReceiptText } from "lucide-react";
import { SalesQuotationActionPageCopy } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { useSalesQuotationActionPage } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotationActionPage";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { SalesQuotationEntrySection } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationEntrySection";
import { SalesQuotationNotFound } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationNotFound";
import { SalesQuotationReportPreview } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/reports/SalesQuotationReportPreview";
import { SalesQuotationDetailsFields } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationDetailsFields";
import { SalesQuotationActionHeader } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationActionHeader";
import { SalesQuotationFileAttachmentFields } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationFileAttachmentFields";
import { SalesQuotationApprovedStatus, SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { SalesOrderApprovedStatus, SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { ItemActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { PartyInformationActiveStatus } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { DiscountMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/discount-maintenance/DiscountMaintenanceConstants";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import {
  findDeliveryReceiptsForSalesOrders,
  toDeliveryReceiptTrackerTransactions,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptTrackerData";
import { useDiscountMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/discount-maintenance/useDiscountMaintenance";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { formatSalesQuotationMoney, getSalesQuotationTotals } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";

export function SalesQuotationActionPage() {
  return (
    <Suspense fallback={<SalesQuotationFormSkeleton />}>
      <SalesQuotationActionPageInner />
    </Suspense>
  );
}

function SalesQuotationActionPageInner() {
  const page = useSalesQuotationActionPage();
  const router = useRouter();
  const { orders: salesOrders, isLoading: salesOrdersAreLoading, isFetching: salesOrdersAreFetching } = useSalesOrderStore();
  const partyStore = usePartyManagementStore();
  const parties = partyStore.records;
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const sellableItems = useItemManagementStore(selectSellableItems);
  const { discounts: discountMaintenanceRecords } = useDiscountMaintenanceStore();
  const salesDiscountOptions = useMemo(
    () => discountMaintenanceRecords.filter((discount) => discount.type === "Sales" && discount.status === DiscountMaintenanceStatuses.Active),
    [discountMaintenanceRecords],
  );
  const partyOptions = useMemo(() => {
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
  const title = getSalesQuotationTitle(page.mode, page.existingRequest?.transNo);
  const totals = getSalesQuotationTotals({ items: page.effectiveItems });
  const linkedSalesOrder = useMemo(() => {
    const relatedOrders = salesOrders.filter((order) => order.referenceNo === page.values.transNo);
    return relatedOrders.find((order) => order.status === SalesOrderApprovedStatus) ?? relatedOrders[0];
  }, [page.values.transNo, salesOrders]);
  const deliveryReceipts = useDeliveryReceiptStore((state) => state.receipts);
  // Every DR of the SOs copied from this SQ: the DR workflow step lists them all.
  const deliveryReceiptTransactions = useMemo(
    () =>
      toDeliveryReceiptTrackerTransactions(
        findDeliveryReceiptsForSalesOrders(
          deliveryReceipts,
          page.values.transNo ? salesOrders.filter((order) => order.referenceNo === page.values.transNo).map((order) => order.transNo) : [],
        ),
      ),
    [deliveryReceipts, page.values.transNo, salesOrders],
  );
  const latestDeliveryReceipt = deliveryReceiptTransactions.at(-1);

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
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === "SQ" && step.href) {
      router.push(step.href);
      return;
    }
    if (step.code === "DR" && latestDeliveryReceipt?.href) {
      router.push(latestDeliveryReceipt.href.replace(/\/edit(?=\/|$)/, "/view"));
      return;
    }

    if (step.code !== "SO") return;

    if (salesOrdersAreLoading || salesOrdersAreFetching) {
      toast("Sales Orders are still loading. Please try again in a moment.");
      return;
    }

    const quotation = page.isReadonly || page.values.status === "For Approval" ? page.existingRequest : await page.handleSubmit(false);
    if (!quotation) return;

    const relatedOrder =
      linkedSalesOrder?.referenceNo === quotation.transNo
        ? linkedSalesOrder
        : salesOrders.find((order) => order.referenceNo === quotation.transNo);
    let nextStepHref: string;
    if (relatedOrder) {
      nextStepHref = `${SalesOrderHref}/view/${relatedOrder.id}`;
    } else {
      const nextStep = new URL(`${SalesOrderHref}/add`, window.location.origin);
      nextStep.searchParams.set("sourceSalesQuotationId", quotation.id);
      nextStepHref = `${nextStep.pathname}${nextStep.search}`;
    }

    if (quotation.status === SalesQuotationApprovedStatus) {
      router.push(nextStepHref);
      return;
    }

    showApprovalRequiredToast({
      moduleCode: "SQ",
      moduleLabel: "Sales Quotation",
      documentNo: quotation.transNo,
      referenceId: quotation.id,
      returnTo: nextStepHref,
      navigate: router.push,
    });
  }

  if (page.needsRecord && page.isLoading) {
    return <SalesQuotationFormSkeleton />;
  }

  if (page.needsRecord && !page.existingRequest) {
    return <SalesQuotationNotFound />;
  }

  return (
    <section className="sales-quotation-form-page grid gap-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={title}
        description={SalesQuotationActionPageCopy[page.mode].description}
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sales document
          </>
        }
        actions={<SalesQuotationActionHeader page={page} />}
      />

      <ModuleTransactionTracker
        currentStep="SQ"
        onStepClick={handleTrackerStepClick}
        steps={[
          {
            code: "SQ",
            label: "Sales Quotation",
            documentNo: page.values.transNo,
            href: page.existingRequest ? `${SalesQuotationHref}/view/${page.existingRequest.id}` : undefined,
          },
          {
            code: "SO",
            label: "Sales Order",
            documentNo: linkedSalesOrder?.transNo,
            href: linkedSalesOrder ? `${SalesOrderHref}/view/${linkedSalesOrder.id}` : SalesOrderHref,
          },
          {
            code: "DR",
            label: "Delivery Receipt",
            documentNo: latestDeliveryReceipt?.documentNo,
            href: latestDeliveryReceipt?.href ?? DeliveryReceiptHref,
            transactions: deliveryReceiptTransactions,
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
          <SalesQuotationDetailsFields
            section="customer"
            isReadonly={page.isReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onAddParty={!page.isReadonly && partyStore.permissions.canCreate ? () => setIsPartyDrawerOpen(true) : undefined}
            onUpdateField={page.updateField}
          />
        </TransactionSection>
        <TransactionSection number={2} title="Quotation Information" collapsible>
          <SalesQuotationDetailsFields
            section="quotation"
            isReadonly={page.isReadonly}
            isTransactionNumberReadonly={page.isTransactionNumberReadonly}
            partyOptions={partyOptions}
            values={page.values}
            onSelectParty={selectParty}
            onUpdateField={page.updateField}
          />
        </TransactionSection>
      </div>
      <TransactionSection number={3} title="Quotation Items" collapsible flush>
        <SalesQuotationEntrySection
          error={page.errors.items}
          isReadonly={page.isReadonly}
          requiredItemType="Goods"
          useSummaryColumnOrder
          itemOptions={sellableItems}
          discountOptions={salesDiscountOptions}
          discountReadonly={page.values.status === SalesQuotationApprovedStatus}
          isCwtRateFromParty={page.isCwtRateFromParty}
          cwtEnabled={page.cwtEnabled}
          rows={page.effectiveItems}
          onCwtEnabledChange={page.setCwtEnabled}
          onRowsChange={page.updateItems}
        />
      </TransactionSection>

      <TransactionTotalsSummary
        customizationKey="sales-quotation:visible-totals:v6"
        title="Sales Quotation Totals"
        rows={[
          { label: "SQ Quantity", value: page.effectiveItems.reduce((sum, item) => sum + Number(item.quantity), 0).toLocaleString("en-US", { maximumFractionDigits: 6 }) },
          { label: "Line Subtotal", value: formatSummaryMoney(totals.grossAmount, page.values.currency) },
          // Like the SO totals: show Less Discr only when a line has a discount.
          ...(totals.discountAmount > 0
            ? [{ label: "Less Discr", value: formatSummaryMoney(totals.discountAmount, page.values.currency, true) }]
            : []),
          { label: "Net Amt", value: formatSummaryMoney(totals.netOfVatAmount, page.values.currency) },
          { label: "VAT", value: formatSummaryMoney(totals.vatAmount, page.values.currency) },
        ]}
        totalLabel="Total Amt"
        totalValue={formatSummaryMoney(totals.totalAmount, page.values.currency)}
      />

      <SalesDocumentSupportSections
        number={4}
        apiPath="/sales/sales-quotation"
        recordId={page.existingRequest?.id}
        status={page.values.status}
        attachments={
          <SalesQuotationFileAttachmentFields
            attachments={page.values.attachments}
            isReadonly={page.isReadonly}
            onAttachmentsChange={(attachments) => page.updateField("attachments", attachments)}
          />
        }
      />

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
      <SalesQuotationReportPreview isOpen={page.showPreview} onClose={() => page.setShowPreview(false)} record={page.previewRecord} />
    </section>
  );
}

function selectSellableItems({ items }: { items: ItemRecord[] }) {
  return items.filter((item) => item.status === ItemActiveStatus && item.sellable && item.itemType === "Goods");
}

function SalesQuotationFormSkeleton() {
  return (
    <section className="grid gap-5">
      <div className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="h-96 animate-pulse rounded-lg bg-white shadow-sm" />
        <div className="h-64 animate-pulse rounded-lg bg-white shadow-sm" />
      </div>
    </section>
  );
}

function getSalesQuotationTitle(mode: string, transNo?: string) {
  if (mode === "add") {
    return SalesQuotationActionPageCopy.add.title;
  }

  if (mode === "edit") {
    return `${SalesQuotationActionPageCopy.edit.title} ${transNo ?? ""}`;
  }

  return `${SalesQuotationActionPageCopy.view.title} ${transNo ?? ""}`;
}

function formatSummaryMoney(amount: number, currency: string, isDeduction = false) {
  if (amount === 0) return "";
  return formatSalesQuotationMoney(isDeduction ? -Math.abs(amount) : amount, currency);
}
