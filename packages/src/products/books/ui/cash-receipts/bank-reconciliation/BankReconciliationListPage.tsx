"use client";

import Link from "next/link";
import { Landmark, Plus, Search } from "lucide-react";
import {
  BankReconciliationHref,
  BankReconciliationStatusFilterOptions,
  BankReconciliationTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationConstants";
import { useBankReconciliationListPage } from "@gr8books/frontend/products/books/hooks/cash-receipts/bank-reconciliation/useBankReconciliationListPage";
import type { BankReconciliationStatusFilter } from "@gr8books/frontend/products/books/types/cash-receipts/bank-reconciliation/BankReconciliationTypes";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { BankReconciliationStatisticCards } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationStatisticCards";
import { BankReconciliationTableRow } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationTableRow";

export function BankReconciliationListPage() {
  const {
    amountRange,
    dateRange,
    handleQueryChange,
    handleUpdateStatus,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    query,
    refreshRecords,
    setAmountRange,
    setDateRange,
    setStatusFilter,
    statusFilter,
    statistics,
    table,
  } = useBankReconciliationListPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Bank Reconciliation"
        description="Match bank statement ending balances and clear outstanding checks and deposits."
        eyebrow={
          <>
            <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
            Cash receipt
          </>
        }
        actions={
          <Link
            href={`${BankReconciliationHref}/add`}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Bank Reconciliation
          </Link>
        }
      />

      <p className="rounded-lg border border-skyblue/20 bg-skyblue/5 px-4 py-3 text-xs text-darknavy">
        Reconciliation records in this table are sample data stored in the browser session. Saved SOA imports and deposit clearance are available in the statement section of the reconciliation form.
      </p>

      <BankReconciliationStatisticCards
        isLoading={isLoading}
        statistics={statistics}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          emptyDescription="Try another BR No., bank name, account code, date range, or status filter."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No bank reconciliations found"
          isLoading={isLoading}
          isSyncing={isRefreshing}
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[80rem]"
          paginationStorageKey={BankReconciliationTablePaginationStorageKey}
          table={table}
          tableTitle="Bank reconciliations"
          toolbar={
            <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
              <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
                <ModuleTableSearch
                  label="Search reconciliations"
                  value={query}
                  onChange={handleQueryChange}
                  placeholder="Search by BR No., bank, account code..."
                />
                <DateRangePicker
                  label="BR Date Range"
                  value={dateRange}
                  onChange={setDateRange}
                />
                <AmountRangePicker
                  label="Bank Balance Range"
                  value={amountRange}
                  onChange={setAmountRange}
                />
                <ModuleTableFilterSelect
                  label="Status"
                  value={statusFilter}
                  options={BankReconciliationStatusFilterOptions}
                  onChange={(value) =>
                    setStatusFilter(value as BankReconciliationStatusFilter)
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-2 xl:w-[7rem]">
                <ModuleTableColumnVisibilityButton table={table} />
                <ModuleTableResetButton
                  className="px-2"
                  isRefreshing={isRefreshing}
                  onClick={refreshRecords}
                >
                  <span className="sr-only">Refresh</span>
                </ModuleTableResetButton>
              </div>
            </ModuleTableToolbar>
          }
          renderRow={(row) => (
            <BankReconciliationTableRow
              key={row.id}
              row={row}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
        />
      </div>
    </section>
  );
}
