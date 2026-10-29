"use client";

import Link from "next/link";
import { FileText, Plus, Search } from "lucide-react";
import {
  JournalVoucherHref,
  JournalVoucherStatusFilters,
  JournalVoucherStatusFilterOptions,
  JournalVoucherTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { useJournalVoucherListPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherListPage";
import type { JournalVoucherStatistics } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { JournalVoucherTableRow } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/overview/JournalVoucherTableRow";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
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

type JournalVoucherStatusFilter = (typeof JournalVoucherStatusFilters)[number];

export function JournalVoucherOverviewPage() {
  const {
    amountRange,
    dateRange,
    handleQueryChange,
    handleUpdateStatus,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    permissions,
    query,
    refreshRecords,
    setAmountRange,
    setDateRange,
    setStatusFilter,
    statusFilter,
    statistics,
    table,
  } = useJournalVoucherListPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Journal Voucher"
        description="Record manual journal vouchers with balanced debit and credit entries."
        eyebrow={
          <>
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            General journal
          </>
        }
        actions={
          <Link
            href={`${JournalVoucherHref}/add`}
            aria-disabled={!permissions.canCreate}
            className={moduleHeaderActionClassNames.primary}
            onClick={(event) => {
              if (!permissions.canCreate) {
                event.preventDefault();
              }
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Journal Voucher
          </Link>
        }
      />

      <JournalVoucherMetrics
        isLoading={isLoading}
        statistics={statistics}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another voucher no., remarks, date range, amount range, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No Journal Vouchers Found"
          isLoading={isLoading}
          isSyncing={isRefreshing}
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[82rem]"
          paginationStorageKey={JournalVoucherTablePaginationStorageKey}
          table={table}
          tableTitle="Journal Vouchers"
          toolbar={
            <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
                <ModuleTableSearch
                  label="Search journal vouchers"
                  value={query}
                  onChange={handleQueryChange}
                  placeholder="Search by voucher no. or remarks"
                />
                <DateRangePicker label="Date Range" value={dateRange} onChange={setDateRange} />
                <AmountRangePicker label="Amount Range" value={amountRange} onChange={setAmountRange} />
                <ModuleTableFilterSelect
                  label="Status"
                  value={statusFilter}
                  options={JournalVoucherStatusFilterOptions}
                  onChange={(value) => setStatusFilter(value as (typeof JournalVoucherStatusFilters)[number])}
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
          renderRow={(row) => (
            <JournalVoucherTableRow key={row.id} row={row} permissions={permissions} onUpdateStatus={handleUpdateStatus} />
          )}
        />
      </div>
    </section>
  );
}

function JournalVoucherMetrics({
  isLoading,
  onStatusFilterChange,
  statistics,
  statusFilter,
}: {
  isLoading: boolean;
  onStatusFilterChange: (status: JournalVoucherStatusFilter) => void;
  statistics: JournalVoucherStatistics;
  statusFilter: JournalVoucherStatusFilter;
}) {
  const totalCount = statistics.totalVouchers;
  const cards = [
    {
      label: "Total Transactions",
      value: totalCount,
      summary: "All time",
      icon: FileText,
      tone: "violet" as const,
      isActive: statusFilter === "all",
      onClick: () => onStatusFilterChange("all"),
    },
    {
      label: "Posted",
      value: statistics.postedVouchers,
      summary: formatPercentage(statistics.postedVouchers, totalCount),
      icon: getModuleStatusMetricIcon("Posted"),
      iconClassName: getModuleStatusMetricIconClassName("Posted"),
      tone: "emerald" as const,
      isActive: statusFilter === "Posted",
      onClick: () => onStatusFilterChange("Posted"),
    },
    {
      label: "For Approval",
      value: statistics.forApprovalVouchers,
      summary: formatPercentage(statistics.forApprovalVouchers, totalCount),
      icon: getModuleStatusMetricIcon("For Approval"),
      iconClassName: getModuleStatusMetricIconClassName("For Approval"),
      tone: "amber" as const,
      isActive: statusFilter === "For Approval",
      onClick: () => onStatusFilterChange("For Approval"),
    },
    {
      label: "Draft",
      value: statistics.draftVouchers,
      summary: formatPercentage(statistics.draftVouchers, totalCount),
      icon: getModuleStatusMetricIcon("Draft"),
      iconClassName: getModuleStatusMetricIconClassName("Draft"),
      tone: "blue" as const,
      isActive: statusFilter === "Draft",
      onClick: () => onStatusFilterChange("Draft"),
    },
    {
      label: "Disapproved",
      value: statistics.disapprovedVouchers,
      summary: formatPercentage(statistics.disapprovedVouchers, totalCount),
      icon: getModuleStatusMetricIcon("Disapproved"),
      iconClassName: getModuleStatusMetricIconClassName("Disapproved"),
      tone: "red" as const,
      isActive: statusFilter === "Disapproved",
      onClick: () => onStatusFilterChange("Disapproved"),
    },
    {
      label: "Cancelled",
      value: statistics.cancelledVouchers,
      summary: formatPercentage(statistics.cancelledVouchers, totalCount),
      icon: getModuleStatusMetricIcon("Cancelled"),
      iconClassName: getModuleStatusMetricIconClassName("Cancelled"),
      tone: "slate" as const,
      isActive: statusFilter === "Cancelled",
      onClick: () => onStatusFilterChange("Cancelled"),
    },
  ];

  return <ModuleStatisticCards compact columns="six" items={cards} isLoading={isLoading} />;
}

function formatPercentage(value: number, total: number) {
  if (total === 0) {
    return "0.00% of total";
  }

  return `${((value / total) * 100).toFixed(2)}% of total`;
}
