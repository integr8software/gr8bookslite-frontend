import {
  PartyInformationExportColumns,
  PartiesAllFilter,
} from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import type {
  PartyClassification,
  PartyInformationStatus,
  PartyInformationTableFiltersProps,
  PartyType,
} from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function PartyInformationTableFilters({
  exportAllRows,
  exportFilteredRows,
  hasActiveFilters,
  classificationFilter,
  classificationOptions,
  partyTypeFilter,
  partyTypeOptions,
  query,
  statusFilter,
  statusOptions,
  table,
  isRefreshing,
  onClassificationFilterChange,
  onPartyTypeFilterChange,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
}: PartyInformationTableFiltersProps) {
  return (
    <ModuleTableToolbar className="!grid-cols-2 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(8rem,1fr)_minmax(8rem,1fr)_minmax(7rem,0.8fr)_minmax(7rem,0.8fr)_minmax(7rem,0.8fr)_3.25rem_3.25rem_3.25rem]">
      <div className="col-span-2">
        <ModuleTableSearch
          label="Search parties"
          value={query}
          onChange={onQueryChange}
          placeholder="Search by name or address"
        />
      </div>
      <ModuleTableFilterSelect
        label="Classification"
        value={classificationFilter}
        options={[PartiesAllFilter, ...classificationOptions].map((option) => ({
          label: option,
          value: option,
        }))}
        onChange={(value) =>
          onClassificationFilterChange(value as PartyClassification | typeof PartiesAllFilter)
        }
      />
      <ModuleTableFilterSelect
        label="Party Type"
        value={partyTypeFilter}
        options={[PartiesAllFilter, ...partyTypeOptions].map((option) => ({
          label: option,
          value: option,
        }))}
        onChange={(value) =>
          onPartyTypeFilterChange(value as PartyType | typeof PartiesAllFilter)
        }
      />
      <ModuleTableFilterSelect
        label="Status"
        value={statusFilter}
        options={[PartiesAllFilter, ...statusOptions].map((option) => ({
          label: option,
          value: option,
        }))}
        onChange={(value) =>
          onStatusFilterChange(value as PartyInformationStatus | typeof PartiesAllFilter)
        }
      />
      <ModuleTableColumnVisibilityButton table={table} />
      <ModuleTableExportButton
        allRows={exportAllRows}
        columns={PartyInformationExportColumns}
        fileName="party-information"
        filteredRows={exportFilteredRows}
        isFiltered={hasActiveFilters}
        table={table}
        title="Party Information"
      />
      <ModuleTableResetButton
        className="px-2"
        isRefreshing={isRefreshing}
        onClick={onRefresh}
      >
        <span className="sr-only">Refresh</span>
      </ModuleTableResetButton>
    </ModuleTableToolbar>
  );
}
