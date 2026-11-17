"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import { WarehouseInventoryStockTableColumns } from "@gr8books/frontend/products/books/constants/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockConstants";
import { createWarehouseInventoryStockRows } from "@gr8books/frontend/products/books/data/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockData";
import { fetchWarehouseInventoryStock, saveWarehouseStockOpening } from "@gr8books/frontend/products/books/services/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockApi";
import { WarehouseInventoryStockQueryKeys } from "@gr8books/frontend/products/books/services/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useWarehousesStore } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouses/useWarehouses";
import type { WarehouseModuleRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseModuleTypes";

export function useWarehouseInventoryStockListPage() {
  const queryClient = useQueryClient();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const stockQuery = useQuery({ queryKey: [...WarehouseInventoryStockQueryKeys.list(), companyId], queryFn: fetchWarehouseInventoryStock, enabled: companyId !== null });
  const openingMutation = useMutation({
    mutationFn: saveWarehouseStockOpening,
    onSuccess: (data) => queryClient.setQueryData([...WarehouseInventoryStockQueryKeys.list(), companyId], data),
  });
  const searchParams = useSearchParams();
  const warehouseId = searchParams.get("warehouseId")?.trim() ?? "";
  const { isLoading: warehousesAreLoading, isRefreshing: warehousesAreRefreshing, refreshWarehouses, warehouses } =
    useWarehousesStore();
  const displayWarehouses = useMemo(
    () => warehouses.map((warehouse) => ({
      ...warehouse,
      items: (stockQuery.data?.stocks ?? []).filter((stock) => stock.warehouseId === warehouse.id).map((stock) => ({
        id: stock.id,
        itemId: stock.itemId,
        itemCode: stock.itemCode,
        itemName: stock.itemName,
        category: stock.category,
        uom: stock.uom,
        onHand: stock.onHand,
        openingQuantity: stock.openingQuantity,
        deliveredQuantity: stock.deliveredQuantity,
        reserved: 0,
        allocated: 0,
        lotNumber: "",
        serialNumber: "",
        storageLocation: "",
        unitCost: stock.unitCost,
      })),
      movements: (stockQuery.data?.movements ?? []).filter((movement) => movement.warehouseId === warehouse.id).map((movement) => ({
        id: movement.id,
        date: movement.date,
        referenceNumber: movement.referenceNumber,
        transactionType: "Delivery Receipt",
        item: stockQuery.data?.stocks.find((stock) => stock.itemId === movement.itemId && stock.warehouseId === warehouse.id)?.itemName ?? "Item",
        quantityIn: 0,
        quantityOut: movement.quantityOut,
        balance: movement.balance,
        user: "",
      })),
    })),
    [warehouses, stockQuery.data],
  );
  const [query, setQueryState] = useState("");
  const [statusFilter, setStatusFilterState] = useState("Active");
  const [warehouseFilter, setWarehouseFilterState] = useState(warehouseId || "All");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([{ id: "warehouse", desc: false }]);
  const records = useMemo(() => createWarehouseInventoryStockRows(displayWarehouses), [displayWarehouses]);
  const filteredRecords = useMemo(
    () => filterWarehouseModuleRows(records, query, statusFilter, warehouseFilter),
    [query, records, statusFilter, warehouseFilter],
  );
  const columns = useMemo(
    () => createWarehouseModuleColumns(WarehouseInventoryStockTableColumns),
    [],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const statuses = getWarehouseModuleStatuses(records);

  function setQuery(value: string) {
    setQueryState(value);
    table.setPageIndex(0);
  }

  function setStatusFilter(value: string) {
    setStatusFilterState(value);
    table.setPageIndex(0);
  }

  function setWarehouseFilter(value: string) {
    setWarehouseFilterState(value);
    table.setPageIndex(0);
  }

  function resetFilters() {
    setQueryState("");
    setStatusFilterState("Active");
    setWarehouseFilterState(warehouseId || "All");
    table.setPageIndex(0);
  }

  return {
    filteredRecords,
    isLoading: warehousesAreLoading || stockQuery.isLoading,
    isRefreshing: warehousesAreRefreshing || stockQuery.isFetching,
    lastSyncedAt: stockQuery.dataUpdatedAt,
    canEditOpening: stockQuery.data?.canEditOpening ?? false,
    items: stockQuery.data?.itemOptions ?? [],
    openingIsSaving: openingMutation.isPending,
    saveOpening: openingMutation.mutateAsync,
    stocks: stockQuery.data?.stocks ?? [],
    query,
    records,
    refreshRecords: () => {
      refreshWarehouses();
      void queryClient.invalidateQueries({ queryKey: WarehouseInventoryStockQueryKeys.list() });
    },
    resetFilters,
    setQuery,
    setStatusFilter,
    setWarehouseFilter,
    statuses,
    statusFilter,
    table,
    warehouseFilter,
    warehouses: displayWarehouses,
  };
}

function createWarehouseModuleColumns(
  columns: typeof WarehouseInventoryStockTableColumns,
): ColumnDef<WarehouseModuleRecord>[] {
  return columns.map((column) => {
    if (!("valueIndex" in column)) {
      return {
        id: column.id,
        header: column.label,
        enableSorting: false,
        meta: { className: column.className },
      };
    }

    return {
      id: column.id,
      accessorFn: (row) => row.values[column.valueIndex] ?? "",
      header: column.label,
      sortingFn: "alphanumeric",
      meta: { className: column.className },
    };
  });
}

function filterWarehouseModuleRows(
  rows: WarehouseModuleRecord[],
  query: string,
  statusFilter: string,
  warehouseId: string,
) {
  const normalizedQuery = normalizeLowercaseText(query);

  return rows.filter(
    (row) =>
      (!warehouseId || warehouseId === "All" || row.warehouseId === warehouseId) &&
      (statusFilter === "All" || row.status === statusFilter) &&
      (!normalizedQuery ||
        [row.status, ...row.values].join(" ").toLowerCase().includes(normalizedQuery)),
  );
}

function getWarehouseModuleStatuses(rows: WarehouseModuleRecord[]) {
  return Array.from(new Set(rows.map((row) => row.status).filter(Boolean))).sort((first, second) =>
    first.localeCompare(second),
  );
}
