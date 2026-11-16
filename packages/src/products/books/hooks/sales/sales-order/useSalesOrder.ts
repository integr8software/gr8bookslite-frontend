"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { SalesOrderQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-order/SalesOrderQueryKeys";
import { createSalesOrder, deleteSalesOrder, fetchSalesOrders, updateSalesOrder } from "@gr8books/frontend/products/books/services/sales/sales-order/SalesOrderApi";
import type { SalesOrderFormValues, SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";

type SalesOrderStoreState = {
  orders: SalesOrderRecord[];
  canEditDiscount: boolean;
  canCreateDiscount: boolean;
  addOrder: (values: SalesOrderFormValues, branchUnitId: number) => Promise<SalesOrderRecord>;
  updateOrder: (record: SalesOrderRecord, branchUnitId: number) => Promise<SalesOrderRecord>;
  deleteOrder: (id: string) => Promise<void>;
  isLoading: boolean;
  isFetching: boolean;
  isMutating: boolean;
  lastSyncedAt: number;
};

export function useSalesOrderStore<TSelected = SalesOrderStoreState>(selector?: (state: SalesOrderStoreState) => TSelected) {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const queryKey = SalesOrderQueryKeys.orders(activeCompanyId);
  const ordersQuery = useQuery({ queryKey, queryFn: fetchSalesOrders, enabled: activeCompanyId !== null });
  type OrderList = Awaited<ReturnType<typeof fetchSalesOrders>>;
  const updateCachedOrders = (update: (orders: SalesOrderRecord[]) => SalesOrderRecord[]) =>
    queryClient.setQueryData<OrderList>(queryKey, (current) => current && { ...current, orders: update(current.orders) });
  const createMutation = useMutation({
    mutationFn: ({ values, branchUnitId }: { values: SalesOrderFormValues; branchUnitId: number }) => createSalesOrder(values, branchUnitId),
    onSuccess: (saved) => updateCachedOrders((current) => [saved, ...current]),
  });
  const updateMutation = useMutation({
    mutationFn: ({ record, branchUnitId }: { record: SalesOrderRecord; branchUnitId: number }) => updateSalesOrder(record, branchUnitId),
    onSuccess: (saved) =>
      updateCachedOrders((current) => current.map((record) => (record.id === saved.id ? saved : record))),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteSalesOrder,
    onSuccess: (_result, id) => updateCachedOrders((current) => current.filter((record) => record.id !== id)),
  });
  const state = useMemo<SalesOrderStoreState>(
    () => ({
      orders: ordersQuery.data?.orders ?? [],
      canEditDiscount: ordersQuery.data?.canEditDiscount ?? false,
      canCreateDiscount: ordersQuery.data?.canCreateDiscount ?? false,
      addOrder: (values, branchUnitId) => createMutation.mutateAsync({ values, branchUnitId }),
      updateOrder: (record, branchUnitId) => updateMutation.mutateAsync({ record, branchUnitId }),
      deleteOrder: async (id) => {
        await deleteMutation.mutateAsync(id);
      },
      isLoading: ordersQuery.isLoading,
      isFetching: ordersQuery.isFetching,
      lastSyncedAt: ordersQuery.dataUpdatedAt,
      isMutating: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
    }),
    [createMutation, deleteMutation, ordersQuery.data, ordersQuery.dataUpdatedAt, ordersQuery.isFetching, ordersQuery.isLoading, updateMutation],
  );
  return selector ? selector(state) : (state as TSelected);
}
