import type { usePcfRfCountSheetListPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/pcf-rf-count-sheet/usePcfRfCountSheetListPage";
import { PcfRfSettlementStatusLabels } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleTableColumnVisibilityButton, ModuleTableFilterSelect, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

type PcfRfCountSheetTableState = ReturnType<typeof usePcfRfCountSheetListPage>;

export function PcfRfCountSheetTableToolbar({ page }: { page: PcfRfCountSheetTableState }) {
  return (
    <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 2xl:!grid-cols-[minmax(0,1fr)_auto]">
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)]">
        <div className="sm:col-span-2 2xl:col-span-1">
          <ModuleTableSearch label="Search PCF/RF Count Sheets" value={page.query} onChange={page.setSearch} placeholder="Search sheet no., fund, custodian, or remarks" />
        </div>
        <DateRangePicker label="Date Range" value={page.dateRange} onChange={page.setCountDateRange} />
        <AmountRangePicker label="Actual Fund Amount" value={page.amountRange} onChange={page.setActualAmountRange} />
        <ModuleTableFilterSelect label="Settlement" value={page.settlementFilter} options={[{ value: "all", label: "All settlements" }, ...Object.entries(PcfRfSettlementStatusLabels).map(([value, label]) => ({ value, label }))]} onChange={page.setSettlementFilter} />
      </div>
      <div className="grid grid-cols-[2fr_1fr_1fr] gap-2 md:grid-cols-[minmax(0,1fr)_3.25rem_3.25rem] 2xl:w-[21.5rem]">
        <ModuleTableFilterSelect label="Status" value={page.statusFilter} options={page.statusOptions} onChange={page.setStatus} />
        <ModuleTableColumnVisibilityButton table={page.table} />
        <ModuleTableResetButton className="px-2" onClick={page.refreshRecords} isRefreshing={page.isRefreshing} />
      </div>
    </ModuleTableToolbar>
  );
}
