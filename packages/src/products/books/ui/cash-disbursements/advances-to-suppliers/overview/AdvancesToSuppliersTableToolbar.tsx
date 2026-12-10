import { AdvancesToSuppliersStatusFilterOptions } from "@gr8books/frontend/products/books/constants/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersConstants";
import type { AdvancesToSuppliersOverviewPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function AdvancesToSuppliersTableToolbar({
  onRefresh,
  page,
}: {
  onRefresh: () => void;
  page: AdvancesToSuppliersOverviewPageState;
}) {
  return (
    <ModuleTableToolbar
      className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none 2xl:!grid-cols-[minmax(0,1fr)_auto]"
      data-spotlight-id="maintenance-table-filters"
    >
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)]">
        <div className="sm:col-span-2 2xl:col-span-1">
          <ModuleTableSearch
            label="Search Advances to Suppliers"
            value={page.query}
            onChange={page.setQuery}
            placeholder="Search by Advances To Suppliers No., Party Name, Account Title, PO Reference, or Remarks"
          />
        </div>
        <DateRangePicker label="Date Range" value={page.dateRange} onChange={page.setDateRange} />
        <AmountRangePicker label="Total Amount" value={page.amountRange} onChange={page.setAmountRange} />
      </div>
      <div
        className="grid grid-cols-[2fr_1fr_1fr] gap-2 md:grid-cols-[minmax(0,1fr)_3.25rem_3.25rem] 2xl:w-[21.5rem]"
        data-spotlight-id="maintenance-table-options"
      >
        <ModuleTableFilterSelect
          label="Status"
          value={page.statusFilter}
          options={AdvancesToSuppliersStatusFilterOptions}
          onChange={page.setStatusFilter}
        />
        <ModuleTableColumnVisibilityButton table={page.table} />
        <ModuleTableResetButton className="px-2" onClick={onRefresh} />
      </div>
    </ModuleTableToolbar>
  );
}
