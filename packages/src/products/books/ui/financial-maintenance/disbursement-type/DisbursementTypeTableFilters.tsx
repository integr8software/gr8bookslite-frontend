import {
  DisbursementTypeExportColumns,
  DisbursementTypeStatusOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/disbursement-type/DisbursementTypeConstants";
import type {
  DisbursementTypeStatusFilter,
  DisbursementTypeTableFiltersProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function DisbursementTypeTableFilters({
  exportAllRows,
  exportFilteredRows,
  hasActiveFilters,
  isRefreshing,
  permissions,
  searchTerm: searchTermProp,
  query,
  statusFilter,
  table,
  title = "Disbursement Types",
  exportFileName = "disbursement-type",
  onQueryChange,
  onRefresh,
  onSearchTermChange,
  onStatusFilterChange,
}: DisbursementTypeTableFiltersProps) {
  const searchTerm = searchTermProp ?? query ?? "";
  const handleSearchTermChange = onSearchTermChange ?? onQueryChange ?? (() => {});

  return (
    <div>
      <ModuleTableToolbar
        className="min-w-0 !grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3"
        data-spotlight-id="disbursement-type-filters"
      >
        <div
          data-spotlight-id="maintenance-table-filters"
          className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(13rem,1.35fr)_minmax(7rem,0.7fr)_auto]"
        >
          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <ModuleTableSearch
              label="Search disbursement types"
              value={searchTerm}
              onChange={handleSearchTermChange}
              placeholder="Search by name, description, status, or account"
            />
          </div>
          <ModuleTableFilterSelect
            label="Status"
            value={statusFilter}
            options={[
              { label: "All", value: "" },
              ...DisbursementTypeStatusOptions.map((status) => ({
                label: status,
                value: status,
              })),
            ]}
            onChange={(value) => onStatusFilterChange(value as DisbursementTypeStatusFilter)}
          />
          <div
            data-spotlight-id="maintenance-table-options"
            className="grid w-full grid-cols-3 gap-2 sm:w-[10.75rem] sm:self-end"
          >
            <ModuleTableColumnVisibilityButton table={table} />
            {permissions.canExport ? (
              <ModuleTableExportButton
                allRows={exportAllRows}
                columns={DisbursementTypeExportColumns}
                fileName={exportFileName}
                filteredRows={exportFilteredRows}
                isFiltered={hasActiveFilters}
                table={table}
                title={title}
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
    </div>
  );
}
