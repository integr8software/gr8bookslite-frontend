"use client";

import { Search } from "lucide-react";
import { BankAccountsTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { getBankAccountsTableMinWidthClassName } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountsData";
import { useBankAccountsTable } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccountsTable";
import type { BankAccountsTableProps } from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { BankAccountsTableFilters } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsTableFilters";
import { BankAccountsTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsTableRow";

export function BankAccountsTable({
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
}: BankAccountsTableProps) {
  const table = useBankAccountsTable(filteredBanks);
  const tableMinWidthClassName = getBankAccountsTableMinWidthClassName(table.getVisibleLeafColumns().length);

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
        paginationStorageKey={BankAccountsTablePaginationStorageKey}
        table={table}
        tableTitle="Bank Accounts"
        toolbar={
          <BankAccountsTableFilters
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
          <BankAccountsTableRow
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
