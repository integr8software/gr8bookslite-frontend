"use client";

import { Suspense, useMemo } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FileText } from "lucide-react";
import { SalesQuotationActionPageCopy } from "@gr8books/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { useSalesQuotationActionPage } from "@gr8books/books/hooks/sales/sales-quotation/useSalesQuotationActionPage";
import { ModuleHeader } from "@gr8books/shared/ui/modules/screen-elements/ModuleHeader";
import { SalesQuotationEntrySection } from "@gr8books/books/ui/sales/sales-quotation/entries/SalesQuotationEntrySection";
import { SalesQuotationNotFound } from "@gr8books/books/ui/sales/sales-quotation/action/SalesQuotationNotFound";
import { SalesQuotationReportPreview } from "@gr8books/books/ui/sales/sales-quotation/reports/SalesQuotationReportPreview";
import { SalesQuotationDetailsFields } from "@gr8books/books/ui/sales/sales-quotation/action/SalesQuotationDetailsFields";
import { SalesQuotationActionHeader } from "@gr8books/books/ui/sales/sales-quotation/action/SalesQuotationActionHeader";
import { SalesQuotationFileAttachmentFields } from "@gr8books/books/ui/sales/sales-quotation/action/SalesQuotationFileAttachmentFields";
import { SalesQuotationHref } from "@gr8books/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { SalesOrderHref } from "@gr8books/books/constants/sales/sales-order/SalesOrderConstants";
import { ModuleTransactionTracker } from "@gr8books/books/ui/transaction-screen/ModuleTransactionTracker";
import { TransactionSection } from "@gr8books/books/ui/transaction-screen/TransactionSection";
import { showApprovalRequiredToast } from "@gr8books/books/ui/transaction-screen/ApprovalRequiredToast";
import { usePartyManagementStore } from "@gr8books/books/hooks/party-management/usePartyManagement";
import { getPartyDisplayName } from "@gr8books/books/data/party-management/PartyManagementData";
import { useItemManagementStore } from "@gr8books/books/hooks/item-management/items/useItemManagement";
import { useSalesOrderStore } from "@gr8books/books/hooks/sales/sales-order/useSalesOrder";
import { useDiscountMaintenanceStore } from "@gr8books/books/hooks/financial-maintenance/discount-maintenance/useDiscountMaintenance";
import { usePostingAccountLookup } from "@gr8books/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import type { ItemRecord } from "@gr8books/books/types/item-management/items/ItemManagementTypes";
import { formatSalesQuotationMoney, getSalesQuotationTotals } from "@gr8books/books/data/sales/sales-quotation/SalesQuotationData";
import { createBlankSalesQuotationAccountingEntry } from "@gr8books/books/data/sales/sales-quotation/SalesQuotationData";
import { TransactionTotalsSummary } from "@gr8books/books/ui/transactions/layout/TransactionTotalsSummary";
import { SalesDocumentSupportSections } from "@gr8books/books/ui/transactions/sales/SalesDocumentSupportSections";
import { AccountingEntryTable } from "@gr8books/books/ui/transactions/accounting-entries/AccountingEntryTable";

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
  const parties = usePartyManagementStore((state) => state.records);
  const sellableItems = useItemManagementStore(selectSellableItems);
  const accountLookupQuery = usePostingAccountLookup();
  const { discounts: discountMaintenanceRecords } = useDiscountMaintenanceStore();
  const accountOptions = useMemo(() => {
    const options = new Map<string, { label: string; name: string; value: string }>();

    (accountLookupQuery.data ?? []).forEach((account) => {
      options.set(account.accountCode, {
        label: account.accountCode,
        name: account.accountTitle,
        value: account.accountCode,
      });
    });

    (page.values.accountingEntries ?? []).forEach((entry) => {
      const accountCode = entry.accountCode.trim();
      const accountTitle = entry.accountTitle.trim();
      const value = accountCode || accountTitle;

      if (value && !options.has(value)) {
        options.set(value, {
          label: accountCode || accountTitle,
          name: accountTitle || accountCode,
          value,
        });
      }
    });

    return [...options.values()];
  }, [accountLookupQuery.data, page.values.accountingEntries]);
  const salesDiscountOptions = useMemo(
    () => discountMaintenanceRecords.filter((discount) => discount.type === "Sales" && discount.status === "Active"),
    [discountMaintenanceRecords],
  );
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
  const title = getSalesQuotationTitle(page.mode, page.existingRequest?.transNo);
  const totals = getSalesQuotationTotals({ items: page.values.items });
  const linkedSalesOrder = useMemo(() => {
    const relatedOrders = salesOrders.filter((order) => order.referenceNo === page.values.transNo);
    return relatedOrders.find((order) => order.status === "Approved") ?? relatedOrders[0];
  }, [page.values.transNo, salesOrders]);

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
  }

  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === "SQ" && step.href) {
      router.push(step.href);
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

    if (quotation.status === "Approved") {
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
          { code: "DR", label: "Delivery Receipt" },
          { code: "SI", label: "Sales Invoice" },
          { code: "CR", label: "Collection Receipt" },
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
          itemOptions={sellableItems}
          discountOptions={salesDiscountOptions}
          rows={page.values.items}
          onRowsChange={page.updateItems}
        />
      </TransactionSection>

      <TransactionSection number={4} title="Accounting Entries" collapsible flush>
        {accountLookupQuery.isError ? (
          <p role="alert" className="px-3 pt-3 text-sm text-red-700">
            Could not load this account.{" "}
            <button type="button" className="font-semibold underline" onClick={() => void accountLookupQuery.refetch()}>
              Try again
            </button>
          </p>
        ) : null}
        <AccountingEntryTable
          createBlankRow={createBlankSalesQuotationAccountingEntry}
          description="Enter the debit and credit distributions for this sales quotation."
          fieldOptions={{ accountTitle: accountOptions }}
          isReadonly={page.isReadonly}
          rows={page.values.accountingEntries ?? []}
          summaryRowHeader="Totals"
          title="Accounting Entries"
          varianceLabel="Variance"
          onFieldChange={(row, columnId, value) => {
            if (columnId !== "accountTitle") return undefined;

            const account = accountLookupQuery.data?.find((option) => option.accountCode === value);
            return account
              ? { accountId: account.accountId, accountCode: account.accountCode, accountTitle: account.accountTitle }
              : { accountCode: value, accountTitle: row.accountTitle };
          }}
          onRowsChange={page.updateAccountingEntries}
        />
      </TransactionSection>

      <TransactionTotalsSummary
        title="Sales Quotation Totals"
        rows={[
          { label: "Gross Amount", value: formatSummaryMoney(totals.grossAmount, page.values.currency) },
          { label: "Discount", value: formatSummaryMoney(totals.discountAmount, page.values.currency, true) },
          { label: "Net of VAT", value: formatSummaryMoney(totals.netOfVatAmount, page.values.currency) },
          { label: "VAT", value: formatSummaryMoney(totals.vatAmount, page.values.currency) },
          { label: "EWT", value: formatSummaryMoney(totals.ewtAmount, page.values.currency, true) },
        ]}
        totalLabel="Total SQ Amount"
        totalValue={formatSummaryMoney(totals.netAmount, page.values.currency)}
      />

      <SalesDocumentSupportSections
        number={5}
        apiPath="/accounting/sales/sales-quotation"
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

      <SalesQuotationReportPreview isOpen={page.showPreview} onClose={() => page.setShowPreview(false)} record={page.previewRecord} />
    </section>
  );
}

function selectSellableItems({ items }: { items: ItemRecord[] }) {
  return items.filter((item) => item.status === "Active" && item.sellable);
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
  const formatted = formatSalesQuotationMoney(amount, currency);
  return isDeduction ? `− ${formatted}` : formatted;
}
