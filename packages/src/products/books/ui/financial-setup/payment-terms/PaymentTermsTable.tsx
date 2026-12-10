"use client";

import { Search } from "lucide-react";
import { PaymentTermsTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import { getPaymentTermsTableMinWidthClassName } from "@gr8books/frontend/products/books/data/financial-setup/payment-terms/PaymentTermsData";
import { usePaymentTermsTable } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTermsTable";
import type { PaymentTermsTableProps } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { PaymentTermsTableFilters } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsTableFilters";
import { PaymentTermsTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsTableRow";

export function PaymentTermsTable({
  datemodeFilter,
  typeFilter,
  filteredTerms,
  hasActiveFilters,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  query,
  statusFilter,
  terms,
  permissions,
  onDatemodeFilterChange,
  onTypeFilterChange,
  onEditTerm,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
  onToggleStatus,
  onViewTerm,
}: PaymentTermsTableProps) {
  const table = usePaymentTermsTable(filteredTerms);
  const tableMinWidthClassName = getPaymentTermsTableMinWidthClassName(table.getVisibleLeafColumns().length);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a term definition to start managing reporting and payment cycles."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Term Records Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={PaymentTermsTablePaginationStorageKey}
        table={table}
        tableTitle="Term Definitions"
        toolbar={
          <PaymentTermsTableFilters
            datemodeFilter={datemodeFilter}
            typeFilter={typeFilter}
            exportAllRows={terms}
            exportFilteredRows={filteredTerms}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={isRefreshing}
            permissions={permissions}
            query={query}
            statusFilter={statusFilter}
            table={table}
            onDatemodeFilterChange={onDatemodeFilterChange}
            onTypeFilterChange={onTypeFilterChange}
            onQueryChange={onQueryChange}
            onRefresh={onRefresh}
            onStatusFilterChange={onStatusFilterChange}
          />
        }
        renderRow={(row) => (
          <PaymentTermsTableRow
            key={row.id}
            row={row}
            permissions={permissions}
            onEditTerm={onEditTerm}
            onToggleStatus={onToggleStatus}
            onViewTerm={onViewTerm}
          />
        )}
      />
    </div>
  );
}
