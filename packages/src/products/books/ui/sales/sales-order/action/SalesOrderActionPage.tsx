"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { DeliveryReceiptHref } from "@gr8books/frontend/products/books/constants/inventory/delivery-receipt/DeliveryReceiptConstants";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { useSalesOrderActionPage } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrderActionPage";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import type { DeliveryReceiptRecord } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { SalesOrderEntrySection } from "@gr8books/frontend/products/books/ui/sales/sales-order/entries/SalesOrderEntrySection";
import { SalesOrderReportPreview } from "@gr8books/frontend/products/books/ui/sales/sales-order/reports/SalesOrderReportPreview";
import { SalesOrderDetailsFields } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderDetailsFields";
import { SalesOrderActionHeader } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderActionHeader";
import { SalesOrderNotFound } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderNotFound";
import { SalesOrderFileAttachmentFields } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderFileAttachmentFields";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { useDiscountMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/discount-maintenance/useDiscountMaintenance";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { formatSalesQuotationCurrency, getSalesQuotationTotals } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { formatParenthesizedAmount } from "@gr8books/frontend/shared/utils/money.util";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";

export function SalesOrderActionPage() {
  const page = useSalesOrderActionPage();
  const { isFetching: receiptsAreFetching, isLoading: receiptsAreLoading, receipts } = useDeliveryReceiptStore();
  const router = useRouter();
  const parties = usePartyManagementStore((state) => state.records);
  const sellableItems = useItemManagementStore(selectSellableItems);
  const { discounts: discountMaintenanceRecords } = useDiscountMaintenanceStore();
  const salesDiscountOptions = useMemo(
    () => discountMaintenanceRecords.filter((discount) => discount.type === "Sales" && discount.status === "Active"),
    [discountMaintenanceRecords],
  );
  const [showPreview, setShowPreview] = useState(false);
  const totals = getSalesQuotationTotals({ items: page.effectiveItems });
  const sourceQuotation = page.allQuotations.find((quotation) => quotation.transNo === page.values.referenceNo);
  const linkedReceipt = findEarliestLinkedDeliveryReceipt(receipts, page.values.transNo);
  const partyOptions = useMemo(() => {
    const options = parties
      .filter((party) => party.status === "Active" && party.partyCodeNo.trim())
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

  function selectParty(partyCode: string, partyName: string) {
    const party = parties.find((record) => record.partyCodeNo === partyCode);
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
    const linkedReceipt = findEarliestLinkedDeliveryReceipt(receipts, order.transNo);
    const nextStepHref = linkedReceipt
      ? `${DeliveryReceiptHref}/view/${linkedReceipt.id}`
      : `${DeliveryReceiptHref}/add?sourceSalesOrderId=${encodeURIComponent(order.id)}`;
    if (order.status === "Approved") {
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
          },
          { code: "SI", label: "Sales Invoice" },
          { code: "CR", label: "Collection Receipt" },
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
        <SalesOrderEntrySection
          error={page.errors.items}
          isReadonly={page.isReadonly}
          itemOptions={sellableItems}
          discountOptions={salesDiscountOptions}
          isCwtRateFromParty={page.isCwtRateFromParty}
          cwtEnabled={page.cwtEnabled}
          onCwtEnabledChange={page.setCwtEnabled}
          currency={page.values.currency}
          rows={page.effectiveItems}
          onRowsChange={page.updateItems}
        />
      </TransactionSection>
      <TransactionTotalsSummary
        customizationKey="sales-order:visible-totals"
        title="Sales Order Totals"
        rows={[
          { label: "Gross Amount", value: formatSummaryMoney(totals.grossAmount) },
          { label: "Net of VAT", value: formatSummaryMoney(totals.netOfVatAmount) },
          { label: "VAT", value: formatSummaryMoney(totals.vatAmount) },
        ]}
        totalLabel="Total SO Amount"
        totalValue={formatSummaryMoney(totals.netAmount)}
      />
      <SalesDocumentSupportSections
        number={5}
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
    </section>
  );
}

function findEarliestLinkedDeliveryReceipt(
  receipts: DeliveryReceiptRecord[],
  salesOrderNo: string,
) {
  return receipts
    .filter((receipt) => (receipt.formValues?.soNo || receipt.referenceNo) === salesOrderNo)
    .sort((first, second) => {
      if (/^\d+$/.test(first.id) && /^\d+$/.test(second.id)) {
        const firstId = BigInt(first.id);
        const secondId = BigInt(second.id);
        return firstId < secondId ? -1 : firstId > secondId ? 1 : 0;
      }
      return first.transactionNo.localeCompare(second.transactionNo, undefined, { numeric: true });
    })[0];
}

function selectSellableItems({ items }: { items: ItemRecord[] }) {
  return items.filter((item) => item.status === "Active" && item.sellable);
}

function formatSummaryMoney(amount: number, isDeduction = false) {
  if (amount === 0) return "";
  return formatParenthesizedAmount(amount, formatSalesQuotationCurrency, isDeduction);
}
