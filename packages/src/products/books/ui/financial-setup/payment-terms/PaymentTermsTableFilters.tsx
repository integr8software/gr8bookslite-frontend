import {
  PaymentTermsDatemodeOptions,
  PaymentTermsExportColumns,
  PaymentTermsStatusOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import type {
  PaymentTermsDatemodeFilter,
  PaymentTermsTableFiltersProps,
  PaymentTermsStatusFilter,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function PaymentTermsTableFilters({
  datemodeFilter,
  typeFilter,
  exportAllRows,
  exportFilteredRows,
  hasActiveFilters,
  isRefreshing,
  permissions,
  query,
  statusFilter,
  table,
  onDatemodeFilterChange,
  onTypeFilterChange,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
}: PaymentTermsTableFiltersProps) {
  return (
    <ModuleTableToolbar
      className="min-w-0 !grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3"
      data-spotlight-id="payment-terms-filters"
    >
      <div
        data-spotlight-id="maintenance-table-filters"
        className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,1.4fr)_minmax(8rem,0.8fr)_minmax(8rem,0.8fr)_auto]"
      >
        <div className="col-span-1 sm:col-span-2 lg:col-span-1">
          <ModuleTableSearch
            label="Search terms"
            value={query}
            onChange={onQueryChange}
            placeholder="Search by name, datemode, or period"
          />
        </div>
        <ModuleTableFilterSelect
          label="Datemode"
          value={datemodeFilter}
          options={[
            { label: "All", value: "All" },
            ...PaymentTermsDatemodeOptions.map((datemode) => ({
              label: datemode,
              value: datemode,
            })),
          ]}
          onChange={(value) => onDatemodeFilterChange(value as PaymentTermsDatemodeFilter)}
        />
        <ModuleTableFilterSelect
          label="Status"
          value={statusFilter}
          options={[
            { label: "All", value: "" },
            ...PaymentTermsStatusOptions.map((status) => ({
              label: status,
              value: status,
            })),
          ]}
          onChange={(value) => onStatusFilterChange(value as PaymentTermsStatusFilter)}
        />
        <div
          data-spotlight-id="maintenance-table-options"
          className="grid w-full grid-cols-3 gap-2 sm:w-[10.75rem] sm:self-end"
        >
          <ModuleTableColumnVisibilityButton table={table} />
          {permissions.canExport ? (
            <ModuleTableExportButton
              allRows={exportAllRows}
              columns={PaymentTermsExportColumns}
              fileName="payment-terms"
              filteredRows={exportFilteredRows}
              isFiltered={hasActiveFilters}
              table={table}
              title="Payment Terms"
            />
          ) : (
            <span aria-hidden="true" />
          )}
          <ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={onRefresh}>
            <span className="sr-only">Refresh</span>
          </ModuleTableResetButton>
        </div>
      </div>
    </ModuleTableToolbar>
  );
}
