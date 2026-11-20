import {
  VehicleTypeStatusOptions,
  VehicleTypesExportColumns,
} from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import type {
  VehicleTypeStatusFilter,
  VehicleTypeTableFiltersProps,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function VehicleTypesTableFilters({
  exportAllRows,
  exportFilteredRows,
  hasActiveFilters,
  isRefreshing,
  permissions,
  query,
  statusFilter,
  table,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
}: VehicleTypeTableFiltersProps) {
  return (
    <ModuleTableToolbar className="min-w-0 !grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3">
      <div
        data-spotlight-id="maintenance-table-filters"
        className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,1.6fr)_minmax(8rem,0.8fr)_auto]"
      >
        <div className="col-span-1 sm:col-span-2 lg:col-span-1">
          <ModuleTableSearch label="Search vehicle types" value={query} onChange={onQueryChange} placeholder="Search by code, name, or description" />
        </div>
        <ModuleTableFilterSelect
          label="Status"
          value={statusFilter}
          options={[{ label: "All", value: "" }, ...VehicleTypeStatusOptions.map((status) => ({ label: status, value: status }))]}
          onChange={(value) => onStatusFilterChange(value as VehicleTypeStatusFilter)}
        />
        <div data-spotlight-id="maintenance-table-options" className="grid w-full grid-cols-3 gap-2 sm:w-[10.75rem] sm:self-end">
          <ModuleTableColumnVisibilityButton table={table} />
          {permissions.canExport ? (
            <ModuleTableExportButton
              allRows={exportAllRows}
              columns={VehicleTypesExportColumns}
              fileName="vehicle-types"
              filteredRows={exportFilteredRows}
              isFiltered={hasActiveFilters}
              table={table}
              title="Vehicle Types"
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
