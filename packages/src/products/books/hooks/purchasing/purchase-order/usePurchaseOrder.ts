"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { deletePurchaseOrder, fetchPurchaseOrders } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { PurchaseOrderQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderQueryKeys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type PurchaseOrderStoreState = {
  orders: PurchaseOrderRecord[];
  deleteOrder: (orderId: string) => void;
  isLoading: boolean;
  isFetching: boolean;
  refreshOrders: () => Promise<PurchaseOrderRecord[]>;
  lastSyncedAt: number;
  isMutating: boolean;
};

export function usePurchaseOrderStore<TSelected = PurchaseOrderStoreState>(selector?: (state: PurchaseOrderStoreState) => TSelected) {
  const ordersQuery = useQuery({
    queryKey: PurchaseOrderQueryKeys.orders(),
    queryFn: fetchPurchaseOrders,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: deletePurchaseOrder,
    onSuccess: () => {
      toast.success("Purchase order deleted successfully.");
      queryClient.invalidateQueries({ queryKey: PurchaseOrderQueryKeys.orders() });
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Failed to delete purchase order."));
    },
  });
  const state = useMemo<PurchaseOrderStoreState>(
    () => ({
      orders: ordersQuery.data ?? [],
      deleteOrder: (orderId) => deleteMutation.mutate(orderId),
      isLoading: ordersQuery.isLoading,
      isFetching: ordersQuery.isFetching,
      refreshOrders: async () => {
        const result = await ordersQuery.refetch();
        if (result.error) throw result.error;
        return result.data ?? [];
      },
      isMutating: deleteMutation.isPending,
      lastSyncedAt: ordersQuery.dataUpdatedAt,
    }),
    [ordersQuery.data, ordersQuery.dataUpdatedAt, ordersQuery.isFetching, ordersQuery.isLoading, ordersQuery.refetch, deleteMutation],
  );

  return selector ? selector(state) : (state as TSelected);
}
