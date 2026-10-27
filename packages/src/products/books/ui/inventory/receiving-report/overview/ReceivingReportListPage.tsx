"use client";

import { Boxes, Search } from "lucide-react";
import { useReceivingReportListPage } from "@gr8books/frontend/products/books/hooks/inventory/receiving-report/useReceivingReportListPage";
import {
  ReceivingReportStatusFilterOptions,
  ReceivingReportTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/inventory/receiving-report/ReceivingReportConstants";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ReceivingReportListHeaderActions } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/overview/ReceivingReportListHeaderActions";
import { ReceivingReportMetrics } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/overview/ReceivingReportMetrics";
import { ReceivingReportTableRow } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/overview/ReceivingReportTableRow";

export function ReceivingReportListPage() {
  const page = useReceivingReportListPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Receiving Report"
        description="Search receiving reports, review warehouse receipts, and create or update received item entries."
        eyebrow={
          <>
            <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
            Inventory
          </>
        }
        actions={<ReceivingReportListHeaderActions />}
      />

      <ReceivingReportMetrics records={page.records} />

      <ModuleTable
        emptyDescription="Try a different RR no., vendor, Party Code, PO no., status, date, or amount range."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No receiving reports matched"
        minWidthClassName="min-w-[92rem]"
        pageSizeOptions={[5, 10, 15, 20, 25, 50]}
        paginationLabel="entries"
        paginationStorageKey={ReceivingReportTablePaginationStorageKey}
        table={page.table}
        tableTitle="Receiving report entries"
        toolbar={
          <ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
            <ModuleTableSearch
              label="Search Receiving Reports"
              value={page.query}
              onChange={page.setQuery}
              placeholder="Search by RR no., vendor, Party Code, or PO no."
            />
            <DateRangePicker
              label="Date Range"
              value={page.dateRange}
              onChange={page.setDateRange}
            />
            <AmountRangePicker
              label="Amount"
              value={page.amountRange}
              onChange={page.setAmountRange}
            />
            <ModuleTableFilterSelect
              label="Status"
              value={page.statusFilter}
              options={ReceivingReportStatusFilterOptions}
              onChange={page.setStatusFilter}
            />
            <ModuleTableResetButton onClick={page.resetFilters} />
          </ModuleTableToolbar>
        }
        renderRow={({ id, original }) => (
          <ReceivingReportTableRow
            key={id}
            id={id}
            record={original}
            onUpdateStatus={page.updateReceivingReportStatus}
          />
        )}
      />
    </section>
  );
}
