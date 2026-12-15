import { BeginningBalanceUploaderStatusFilterOptions } from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type { useBeginningBalanceUploaderOverviewPage } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderOverviewPage";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function BeginningBalanceUploaderTableToolbar({
  onRefresh,
  page,
}: {
  onRefresh: () => void;
  page: ReturnType<typeof useBeginningBalanceUploaderOverviewPage>;
}) {
  return (
    <ModuleTableToolbar
      className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]"
      data-spotlight-id="maintenance-table-filters"
    >
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
        <ModuleTableSearch
          label="Search beginning balances"
          value={page.query}
          onChange={page.setQuery}
          placeholder="Search by transaction no. or remarks"
        />
        <DateRangePicker
          label="BB Date"
          value={page.dateRange}
          onChange={page.setDateRange}
        />
        <AmountRangePicker
          label="Amount Range"
          value={page.amountRange}
          onChange={page.setAmountRange}
        />
        <ModuleTableFilterSelect
          label="Status"
          value={page.statusFilter}
          options={BeginningBalanceUploaderStatusFilterOptions}
          onChange={page.setStatusFilter}
        />
      </div>
      <div
        className="grid grid-cols-2 gap-2 xl:w-[7rem]"
        data-spotlight-id="maintenance-table-options"
      >
        <ModuleTableColumnVisibilityButton table={page.table} />
        <ModuleTableResetButton
          className="px-2"
          isRefreshing={page.isRefreshing}
          onClick={onRefresh}
        >
          <span className="sr-only">Refresh</span>
        </ModuleTableResetButton>
      </div>
    </ModuleTableToolbar>
  );
}
