import { PartyManagementTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { usePartyManagementTable } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import type { PartyInformationTableProps } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { PartyInformationTableFilters } from "@gr8books/frontend/products/books/ui/party-management/overview/table/PartyInformationTableFilters";
import { PartyInformationTableRow } from "@gr8books/frontend/products/books/ui/party-management/overview/table/PartyInformationTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { Search } from "lucide-react";

export function PartyInformationTable({ isLoading, isRefreshing, lastSyncedAt, records, onRefresh }: PartyInformationTableProps) {
  const partyTable = usePartyManagementTable(records);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Try adjusting the search or filters, or add a new party record."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Party Records Found."
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName="min-w-[64rem]"
        paginationStorageKey={PartyManagementTablePaginationStorageKey}
        paginationTotalRows={partyTable.totalRows}
        table={partyTable.table}
        tableTitle="Party Records"
        toolbar={
          <PartyInformationTableFilters
            exportAllRows={partyTable.exportAllRows}
            exportFilteredRows={partyTable.exportFilteredRows}
            hasActiveFilters={partyTable.hasActiveFilters}
            classificationFilter={partyTable.classificationFilter}
            classificationOptions={partyTable.classificationOptions}
            partyTypeFilter={partyTable.partyTypeFilter}
            partyTypeOptions={partyTable.partyTypeOptions}
            query={partyTable.query}
            statusFilter={partyTable.statusFilter}
            statusOptions={partyTable.statusOptions}
            table={partyTable.table}
            onClassificationFilterChange={partyTable.setClassificationFilter}
            onPartyTypeFilterChange={partyTable.setPartyTypeFilter}
            onQueryChange={partyTable.setQuery}
            onRefresh={onRefresh}
            isRefreshing={isRefreshing}
            onStatusFilterChange={partyTable.setStatusFilter}
          />
        }
        renderRow={(row) => <PartyInformationTableRow key={row.id} row={row} />}
      />
    </div>
  );
}
