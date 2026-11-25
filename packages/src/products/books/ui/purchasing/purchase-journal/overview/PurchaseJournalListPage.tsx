"use client";

import Link from "next/link";
import { Ban, BookOpenCheck, CheckCircle2, FileClock, Plus, Search, Timer, XCircle } from "lucide-react";
import {
  PurchaseJournalHref,
  PurchaseJournalStatusFilterOptions,
  PurchaseJournalTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import { usePurchaseJournalListPage } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-journal/usePurchaseJournalListPage";
import { PurchaseJournalTableRow } from "@gr8books/frontend/products/books/ui/purchasing/purchase-journal/overview/PurchaseJournalTableRow";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

export function PurchaseJournalListPage() {
  const {
    amountRange,
    dateRange,
    handleQueryChange,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    query,
    records,
    refreshRecords,
    setAmountRange,
    setDateRange,
    setStatusFilter,
    statusFilter,
    table,
  } = usePurchaseJournalListPage();
  const count = (status: string) => records.filter((record) => record.status === status).length;

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Purchase Journal"
        description="Record supplier purchases and review their journal entries."
        eyebrow={
          <>
            <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Purchasing document
          </>
        }
        actions={
          <Link href={`${PurchaseJournalHref}/add`} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Journal
          </Link>
        }
      />

      <ModuleStatisticCards
        compact
        columns="six"
        items={[
          {
            label: "Total Journals",
            value: records.length,
            summary: "All purchase journals",
            icon: BookOpenCheck,
            tone: "blue",
            isActive: statusFilter === "all",
            onClick: () => setStatusFilter("all"),
          },
          {
            label: "Draft",
            value: count("Draft"),
            summary: "Not yet submitted",
            icon: FileClock,
            tone: "slate",
            isActive: statusFilter === "Draft",
            onClick: () => setStatusFilter("Draft"),
          },
          {
            label: "For Approval",
            value: count("For Approval"),
            summary: "Awaiting approval",
            icon: Timer,
            tone: "amber",
            isActive: statusFilter === "For Approval",
            onClick: () => setStatusFilter("For Approval"),
          },
          {
            label: "Posted",
            value: count("Posted"),
            summary: "Posted to the ledger",
            icon: CheckCircle2,
            tone: "emerald",
            isActive: statusFilter === "Posted",
            onClick: () => setStatusFilter("Posted"),
          },
          {
            label: "Disapproved",
            value: count("Disapproved"),
            summary: "Not approved",
            icon: XCircle,
            tone: "red",
            isActive: statusFilter === "Disapproved",
            onClick: () => setStatusFilter("Disapproved"),
          },
          {
            label: "Cancelled",
            value: count("Cancelled"),
            summary: "Cancelled journals",
            icon: Ban,
            tone: "red",
            isActive: statusFilter === "Cancelled",
            onClick: () => setStatusFilter("Cancelled"),
          },
        ]}
      />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another PJ no., supplier, invoice, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No purchase journals found"
          isLoading={isLoading}
          isSyncing={isRefreshing}
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[72rem]"
          paginationStorageKey={PurchaseJournalTablePaginationStorageKey}
          table={table}
          tableTitle="Purchase Journals"
          toolbar={
            <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
                <ModuleTableSearch
                  label="Search purchase journals"
                  value={query}
                  onChange={handleQueryChange}
                  placeholder="Search by PJ no., supplier, or invoice"
                />
                <DateRangePicker label="Date Range" value={dateRange} onChange={setDateRange} />
                <AmountRangePicker label="Amount Range" value={amountRange} onChange={setAmountRange} />
                <ModuleTableFilterSelect
                  label="Status"
                  value={statusFilter}
                  options={PurchaseJournalStatusFilterOptions}
                  onChange={setStatusFilter}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 xl:w-[7rem]">
                <ModuleTableColumnVisibilityButton table={table} />
                <ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={refreshRecords}>
                  <span className="sr-only">Refresh</span>
                </ModuleTableResetButton>
              </div>
            </ModuleTableToolbar>
          }
          renderRow={({ id, original }) => <PurchaseJournalTableRow key={id} record={original} />}
        />
      </div>
    </section>
  );
}
