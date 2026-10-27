"use client";

import { Search } from "lucide-react";
import { BankMasterfileTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import { getBankMasterfileTableMinWidthClassName } from "@gr8books/frontend/products/books/data/financial-maintenance/bank-masterfile/BankMasterfileData";
import { useBankMasterfileTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfileTable";
import type { BankMasterfileTableProps } from "@gr8books/frontend/products/books/types/financial-maintenance/bank-masterfile/BankMasterfileTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { BankMasterfileTableFilters } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileTableFilters";
import { BankMasterfileTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileTableRow";

export function BankMasterfileTable({
  banks,
  filteredBanks,
  hasActiveFilters,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  permissions,
  query,
  statusFilter,
  onEditBank,
  onManageCheckTemplates,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
  onToggleStatus,
  onViewBank,
}: BankMasterfileTableProps) {
  const table = useBankMasterfileTable(filteredBanks);
  const tableMinWidthClassName = getBankMasterfileTableMinWidthClassName(table.getVisibleLeafColumns().length);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a bank account to start managing Cash in Bank chart accounts."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Bank Records Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={BankMasterfileTablePaginationStorageKey}
        table={table}
        tableTitle="Bank Accounts"
        toolbar={
          <BankMasterfileTableFilters
            exportAllRows={banks}
            exportFilteredRows={filteredBanks}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={isRefreshing}
            permissions={permissions}
            query={query}
            statusFilter={statusFilter}
            table={table}
            onQueryChange={onQueryChange}
            onRefresh={onRefresh}
            onStatusFilterChange={onStatusFilterChange}
          />
        }
        renderRow={(row) => (
          <BankMasterfileTableRow
            key={row.id}
            row={row}
            permissions={permissions}
            onEditBank={onEditBank}
            onManageCheckTemplates={onManageCheckTemplates}
            onToggleStatus={onToggleStatus}
            onViewBank={onViewBank}
          />
        )}
      />
    </div>
  );
}
