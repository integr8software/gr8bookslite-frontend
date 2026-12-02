import {
  ProjectMaintenanceExportColumns,
  ProjectMaintenanceStatusOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/project-maintenance/ProjectMaintenanceConstants";
import type {
  ProjectMaintenanceStatusFilter,
  ProjectMaintenanceTableFiltersProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function ProjectMaintenanceTableFilters({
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
}: ProjectMaintenanceTableFiltersProps) {
  return (
    <ModuleTableToolbar
      className="min-w-0 !grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3"
      data-spotlight-id="project-maintenance-filters"
    >
      <div
        data-spotlight-id="maintenance-table-filters"
        className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(13rem,1.35fr)_minmax(7rem,0.7fr)_auto]"
      >
        <div className="col-span-1 lg:col-span-1">
          <ModuleTableSearch
            label="Search projects"
            value={query}
            onChange={onQueryChange}
            placeholder="Search by project name, description, or status"
          />
        </div>
        <ModuleTableFilterSelect
          label="Status"
          value={statusFilter}
          options={[
            { label: "All", value: "" },
            ...ProjectMaintenanceStatusOptions.map((status) => ({
              label: status,
              value: status,
            })),
          ]}
          onChange={(value) => onStatusFilterChange(value as ProjectMaintenanceStatusFilter)}
        />
        <div
          data-spotlight-id="maintenance-table-options"
          className="grid w-full grid-cols-3 gap-2 sm:w-[10.75rem] sm:self-end"
        >
          <ModuleTableColumnVisibilityButton table={table} />
          {permissions.canExport ? (
            <ModuleTableExportButton
              allRows={exportAllRows}
              columns={ProjectMaintenanceExportColumns}
              fileName="project-maintenance"
              filteredRows={exportFilteredRows}
              isFiltered={hasActiveFilters}
              table={table}
              title="Project Maintenance"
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
