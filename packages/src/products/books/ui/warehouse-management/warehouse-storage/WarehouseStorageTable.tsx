"use client";

import { Search } from "lucide-react";
import { WarehouseStoragePaginationStorageKey } from "@gr8books/frontend/products/books/constants/warehouse-management/warehouse-storage/WarehouseStorageConstants";
import type { useWarehouseStorageListPage } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouse-storage/useWarehouseStorageListPage";
import type { WarehouseModuleRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseModuleTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { WarehouseStorageTableRow } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouse-storage/WarehouseStorageTableRow";

type WarehouseStorageTableProps = {
  hasActiveFilters: boolean;
  onEditRecord: (record: WarehouseModuleRecord) => void;
  onViewRecord: (record: WarehouseModuleRecord) => void;
  page: ReturnType<typeof useWarehouseStorageListPage>;
};

export function WarehouseStorageTable({
  hasActiveFilters,
  onEditRecord,
  onViewRecord,
  page,
}: WarehouseStorageTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        variant="embedded"
        emptyDescription="Add warehouse storage to define simple areas, bins, shelves, or cold storage."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Warehouse Storage Found"
        isLoading={page.isLoading}
        isSyncing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        minWidthClassName="min-w-[70rem] table-fixed"
        paginationStorageKey={WarehouseStoragePaginationStorageKey}
        table={page.table}
        tableTitle="Warehouse Storage"
        toolbar={
          <ModuleTableToolbar className="lg:grid-cols-[minmax(24rem,2.5fr)_minmax(11rem,1fr)_3rem]">
            <ModuleTableSearch
              label="Search warehouse storage"
              placeholder="Search code, name, warehouse, path"
              value={page.query}
              onChange={page.setQuery}
            />
            <ModuleTableFilterSelect
              label="Status"
              value={page.statusFilter}
              options={[
                { label: "All", value: "All" },
                ...page.statuses.map((status) => ({
                  label: status,
                  value: status,
                })),
              ]}
              onChange={page.setStatusFilter}
            />
            <ModuleTableResetButton
              aria-label={hasActiveFilters ? "Reset filters" : "Refresh records"}
              className="lg:w-12"
              isRefreshing={page.isRefreshing}
              onClick={hasActiveFilters ? page.resetFilters : page.refreshRecords}
            />
          </ModuleTableToolbar>
        }
        renderRow={(row) => (
          <WarehouseStorageTableRow
            key={row.id}
            row={row}
            onDeleteRecord={page.setPendingDelete}
            onEditRecord={onEditRecord}
            onSelectRecord={(record) => page.setSelectedRecordId(record.id)}
            onViewRecord={onViewRecord}
          />
        )}
      />
    </div>
  );
}
