"use client";

import { ClipboardList, Search } from "lucide-react";
import {
  SalesQuotationStatusFilterOptions,
  SalesQuotationTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { useSalesQuotationOverviewPage } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotationOverviewPage";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { SalesQuotationListHeaderActions } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/overview/SalesQuotationListHeaderActions";
import { SalesQuotationTableRow } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/overview/SalesQuotationTableRow";
import { SalesQuotationMetrics } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/overview/SalesQuotationMetrics";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

export function SalesQuotationOverviewPage() {
  const {
    amountRange,
    dateRange,
    handleConfirmDelete,
    handleQueryChange,
    isMutating,
    lastSyncedAt,
    pendingDeleteRequest,
    query,
    requests,
    resetFilters,
    setAmountRange,
    setDateRange,
    setPendingDeleteRequest,
    setStatusFilter,
    statusFilter,
    table,
  } = useSalesQuotationOverviewPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Sales Quotation"
        description="Prepare sales quotations, review party details, and preview the printable quotation before approval."
        eyebrow={
          <>
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            Sales document
          </>
        }
        actions={<SalesQuotationListHeaderActions />}
      />

      <SalesQuotationMetrics records={requests} />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          variant="embedded"
          emptyDescription="Try another quotation no., party, project, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No sales quotations found"
          lastSyncedAt={lastSyncedAt}
          minWidthClassName="min-w-[74rem]"
          paginationStorageKey={SalesQuotationTablePaginationStorageKey}
          table={table}
          tableTitle="Sales quotations"
          toolbar={
            <ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
              <ModuleTableSearch
                label="Search sales quotations"
                value={query}
                onChange={handleQueryChange}
                placeholder="Search by quotation no., party, project, or status"
              />
              <DateRangePicker label="Date Range" value={dateRange} onChange={setDateRange} />
              <AmountRangePicker label="Amount" value={amountRange} onChange={setAmountRange} />
              <ModuleTableFilterSelect
                label="Status"
                value={statusFilter}
                options={SalesQuotationStatusFilterOptions}
                onChange={(value) => setStatusFilter(value as typeof statusFilter)}
              />
              <ModuleTableResetButton onClick={resetFilters} />
            </ModuleTableToolbar>
          }
          renderRow={({ id, original }) => <SalesQuotationTableRow key={id} request={original} onDeleteRequest={setPendingDeleteRequest} />}
        />
      </div>

      <AppDialog
        isOpen={Boolean(pendingDeleteRequest)}
        isPending={isMutating}
        title="Delete sales quotation?"
        description={`This will remove quotation ${pendingDeleteRequest?.transNo ?? "the selected quotation"}.`}
        confirmLabel="Delete Quotation"
        tone="danger"
        onCancel={() => setPendingDeleteRequest(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
