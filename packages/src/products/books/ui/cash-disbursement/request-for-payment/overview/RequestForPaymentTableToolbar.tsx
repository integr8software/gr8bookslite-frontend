import { RequestForPaymentStatusOptions } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import type { RequestForPaymentOverviewPageState } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function RequestForPaymentTableToolbar({
  onRefresh,
  page,
}: {
  onRefresh: () => void;
  page: RequestForPaymentOverviewPageState;
}) {
  return (
    <ModuleTableToolbar
      className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none"
      data-spotlight-id="maintenance-table-filters"
    >
      <ModuleTableSearch
        label="Search payment requests"
        value={page.query}
        onChange={page.setQuery}
        placeholder="Search by Request No., Payee, or Method"
      />
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_7rem]">
        <DateRangePicker label="Document Date" value={page.dateRange} onChange={page.setDateRange} />
        <AmountRangePicker label="Total Amount" value={page.amountRange} onChange={page.setAmountRange} />
        <ModuleTableFilterSelect
          label="Status"
          value={page.statusFilter}
          options={RequestForPaymentStatusOptions.map((status) => ({ label: status, value: status }))}
          onChange={page.setStatusFilter}
        />
        <div className="grid grid-cols-2 gap-2" data-spotlight-id="maintenance-table-options">
          <ModuleTableColumnVisibilityButton table={page.table} />
          <ModuleTableResetButton className="px-2" onClick={onRefresh} />
        </div>
      </div>
    </ModuleTableToolbar>
  );
}
