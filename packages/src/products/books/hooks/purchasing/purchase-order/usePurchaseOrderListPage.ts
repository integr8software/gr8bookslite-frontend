"use client";

import { useMemo, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { getPurchaseOrderTotals } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { PurchaseOrderStatus } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";

export function usePurchaseOrderListPage() {
  const { deleteOrder, isMutating, lastSyncedAt, orders } = usePurchaseOrderStore();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilterState] = useState<PurchaseOrderStatus | "all">("all");
  const [sorting, setSorting] = useState<SortingState>([{ id: "documentDate", desc: true }]);
  const [pendingDeleteOrder, setPendingDeleteOrder] = useState<PurchaseOrderRecord | null>(null);
  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return orders.filter((order) =>
      (statusFilter === "all" || order.status === statusFilter) &&
      (!normalizedQuery ||
        [order.transNo, order.vceCode, order.vceName, order.purchaseType, order.status, order.prNo, order.projectCode, order.projectName]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery)),
    );
  }, [orders, query, statusFilter]);
  const columns = useMemo<ColumnDef<PurchaseOrderRecord>[]>(
    () => [
      createColumn("transNo", "PO No.", "w-[10%]"),
      createColumn("documentDate", "Date", "w-[8%]"),
      createColumn("prNo", "PR No.", "w-[9%]"),
      {
        id: "department",
        header: "Department / RC",
        accessorFn: (order) => order.items.find((item) => item.responsibilityCenter)?.responsibilityCenter ?? "",
        enableSorting: false,
        meta: { className: "w-[11%]" },
      },
      createColumn("vceName", "Supplier", "w-[8%]"),
      createColumn("purchaseType", "Purchase Type", "w-[12%]"),
      createColumn("deliveryDate", "Required Date", "w-[11%]"),
      {
        id: "grossAmount",
        header: "Amount",
        accessorFn: (order) => getPurchaseOrderTotals(order).grossAmount,
        sortingFn: "basic",
        meta: { className: "w-[9%]" },
      },
      createColumn("status", "Status", "w-[11%]"),
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[11%] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredOrders,
    columns,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function handleQueryChange(value: string) {
    setQuery(value);
    table.setPageIndex(0);
  }

  function setStatusFilter(value: PurchaseOrderStatus | "all") {
    setStatusFilterState(value);
    table.setPageIndex(0);
  }

  function handleConfirmDelete() {
    if (!pendingDeleteOrder) return;

    deleteOrder(pendingDeleteOrder.id);
    setPendingDeleteOrder(null);
  }

  return {
    handleConfirmDelete,
    handleQueryChange,
    isMutating,
    lastSyncedAt,
    pendingDeleteOrder,
    query,
    orders,
    setPendingDeleteOrder,
    setStatusFilter,
    statusFilter,
    table,
  };
}

function createColumn(key: keyof PurchaseOrderRecord, header: string, className: string): ColumnDef<PurchaseOrderRecord> {
  return {
    accessorKey: key,
    header,
    sortingFn: key === "documentDate" ? "datetime" : "alphanumeric",
    meta: { className },
  };
}
