"use client";

import Link from "next/link";
import { Ban, CheckCircle2, FileClock, FileText, Plus, Search, Timer, XCircle } from "lucide-react";
import { formatBillingCurrency, formatBillingDate, countBillingsByStatus } from "@gr8books/frontend/products/books/data/sales/billing/BillingData";
import {
  BillingHref,
  BillingStatusFilterOptions,
  BillingTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/sales/billing/BillingConstants";
import { useBillingStore, useBillingTable } from "@gr8books/frontend/products/books/hooks/sales/billing/useBilling";
import type { BillingStatus } from "@gr8books/frontend/products/books/types/sales/billing/BillingTypes";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableFilterSelect,
  ModuleTableColumnVisibilityButton,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { BillingRecordActions } from "@gr8books/frontend/products/books/ui/sales/billing/overview/BillingRecordActions";

export function BillingListPage() {
  const { invoices, isLoading, isRefreshing, lastSyncedAt, refreshRecords, updateInvoiceStatus } = useBillingStore();
  const tableState = useBillingTable(invoices);
  const count = (status: BillingStatus) => countBillingsByStatus(invoices, status);

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Billing"
        description="Create and manage customer billings and their invoice entries."
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sales document
          </>
        }
        actions={
          <Link href={`${BillingHref}/add`} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Billing
          </Link>
        }
      />

      <ModuleStatisticCards
        compact
        columns="six"
        isLoading={isLoading}
        items={[
          {
            label: "Total Billings",
            value: invoices.length,
            summary: "All billings",
            icon: FileText,
            tone: "blue",
            isActive: tableState.statusFilter === "all",
            onClick: () => tableState.setStatusFilter("all"),
          },
          {
            label: "Draft",
            value: count("Draft"),
            summary: "Not yet submitted",
            icon: FileClock,
            tone: "slate",
            isActive: tableState.statusFilter === "Draft",
            onClick: () => tableState.setStatusFilter("Draft"),
          },
          {
            label: "For Approval",
            value: count("For Approval"),
            summary: "Awaiting approval",
            icon: Timer,
            tone: "amber",
            isActive: tableState.statusFilter === "For Approval",
            onClick: () => tableState.setStatusFilter("For Approval"),
          },
          {
            label: "Posted",
            value: count("Posted"),
            summary: "Approved and posted",
            icon: CheckCircle2,
            tone: "emerald",
            isActive: tableState.statusFilter === "Posted",
            onClick: () => tableState.setStatusFilter("Posted"),
          },
          {
            label: "Disapproved",
            value: count("Disapproved"),
            summary: "Not approved",
            icon: XCircle,
            tone: "red",
            isActive: tableState.statusFilter === "Disapproved",
            onClick: () => tableState.setStatusFilter("Disapproved"),
          },
          {
            label: "Cancelled",
            value: count("Cancelled"),
            summary: "Cancelled billings",
            icon: Ban,
            tone: "red",
            isActive: tableState.statusFilter === "Cancelled",
            onClick: () => tableState.setStatusFilter("Cancelled"),
          },
        ]}
      />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another billing number, customer, reference, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No billings matched"
          isLoading={isLoading}
          isSyncing={isRefreshing}
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[82rem]"
          paginationStorageKey={BillingTablePaginationStorageKey}
          table={tableState.table}
          tableTitle="Billings"
          toolbar={
            <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
                <ModuleTableSearch
                  label="Search billings"
                  value={tableState.query}
                  onChange={tableState.setQuery}
                  placeholder="Search by billing no., customer, or reference"
                />
                <DateRangePicker label="Date Range" value={tableState.dateRange} onChange={tableState.setDateRange} />
                <AmountRangePicker label="Amount Range" value={tableState.amountRange} onChange={tableState.setAmountRange} />
                <ModuleTableFilterSelect
                  label="Status"
                  value={tableState.statusFilter}
                  options={BillingStatusFilterOptions}
                  onChange={(value) => tableState.setStatusFilter(value as Parameters<typeof tableState.setStatusFilter>[0])}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 xl:w-[7rem]">
                <ModuleTableColumnVisibilityButton table={tableState.table} />
                <ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={refreshRecords}>
                  <span className="sr-only">Refresh</span>
                </ModuleTableResetButton>
              </div>
            </ModuleTableToolbar>
          }
          renderRow={({ id, original }) => (
            <tr key={id} className="module-table-row border-b border-darknavy/8 text-xs last:border-b-0">
              <td className="px-2 py-2 font-semibold">
                <Link className="text-skyblue hover:underline" href={`${BillingHref}/view/${original.id}`}>
                  {original.transactionNo}
                </Link>
              </td>
              <td className="px-2 py-2 whitespace-nowrap">{formatBillingDate(original.documentDate)}</td>
              <td className="px-2 py-2">{original.customerName}</td>
              <td className="px-2 py-2">{original.referenceNo || "—"}</td>
              <td className="px-2 py-2 font-medium">{formatBillingCurrency(original.amount)}</td>
              <td className="px-2 py-2">
                <ModuleStatusBadge status={original.status} />
              </td>
              <td className="px-2 py-2">
                <BillingRecordActions record={original} onUpdateStatus={updateInvoiceStatus} />
              </td>
            </tr>
          )}
        />
      </div>
    </section>
  );
}
