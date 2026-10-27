"use client";

import { Search } from "lucide-react";
import { PaymentTypeTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-maintenance/payment-type/PaymentTypeConstants";
import { getPaymentTypeTableMinWidthClassName } from "@gr8books/frontend/products/books/data/financial-maintenance/payment-type/PaymentTypeData";
import { usePaymentTypeTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentTypeTable";
import type { PaymentTypeTableProps } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { PaymentTypeTableFilters } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeTableFilters";
import { PaymentTypeTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeTableRow";

export function PaymentTypeTable({
  filteredPaymentTypes,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  paymentTypes,
  permissions,
  searchTerm,
  statusFilter,
  typeFilter,
  typeFilterOptions,
  onEdit,
  onRefresh,
  onReorder,
  onSearchTermChange,
  onStatusFilterChange,
  onToggleStatus,
  onTypeFilterChange,
  onView,
}: PaymentTypeTableProps) {
  const table = usePaymentTypeTable(filteredPaymentTypes);
  const tableMinWidthClassName = getPaymentTypeTableMinWidthClassName(table.getVisibleLeafColumns().length);
  const hasActiveFilters = searchTerm.trim().length > 0 || typeFilter !== "" || statusFilter !== "Active";

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a payment type to start managing payment methods for voucher workflows."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Payment Types Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={PaymentTypeTablePaginationStorageKey}
        table={table}
        tableTitle="Payment Types"
        toolbar={
          <PaymentTypeTableFilters
            exportAllRows={paymentTypes}
            exportFilteredRows={filteredPaymentTypes}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={isRefreshing}
            permissions={permissions}
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            table={table}
            typeFilter={typeFilter}
            typeFilterOptions={typeFilterOptions}
            onRefresh={onRefresh}
            onSearchTermChange={onSearchTermChange}
            onStatusFilterChange={onStatusFilterChange}
            onTypeFilterChange={onTypeFilterChange}
          />
        }
        renderRow={(row) => (
          <PaymentTypeTableRow
            key={row.id}
            row={row}
            permissions={permissions}
            visiblePaymentTypeIds={filteredPaymentTypes.map((paymentType) => paymentType.id)}
            onEdit={onEdit}
            onReorder={onReorder}
            onToggleStatus={onToggleStatus}
            onView={onView}
          />
        )}
      />
    </div>
  );
}
