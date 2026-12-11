import { CashAndCheckReleaseStatusOptions, CashAndCheckReleaseTypeOptions } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-and-check-release/CashAndCheckReleaseConstants";
import type { useCashAndCheckReleaseListPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-and-check-release/useCashAndCheckReleaseListPage";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function CashAndCheckReleaseTableToolbar({ page }: { page: ReturnType<typeof useCashAndCheckReleaseListPage> }) {
  return (
    <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 2xl:!grid-cols-[minmax(0,1fr)_auto]">
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)]">
        <ModuleTableSearch label="Search cash and checks" value={page.query} onChange={page.setSearch} placeholder="Search check no., voucher no., payee, bank, or Cash Advance" />
        <DateRangePicker label="Date" value={page.dateRange} onChange={page.setCheckDateRange} />
      </div>
      <div className="grid grid-cols-[2fr_2fr_1fr_1fr] gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3.25rem_3.25rem] 2xl:w-[32rem]">
        <ModuleTableFilterSelect label="Type" value={page.typeFilter} options={CashAndCheckReleaseTypeOptions} onChange={page.setType} />
        <ModuleTableFilterSelect label="Status" value={page.statusFilter} options={CashAndCheckReleaseStatusOptions} onChange={page.setStatus} />
        <ModuleTableColumnVisibilityButton table={page.table} />
        <ModuleTableResetButton className="px-2" onClick={page.refreshRecords} isRefreshing={page.isRefreshing} />
      </div>
    </ModuleTableToolbar>
  );
}
