"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPurchaseRequests } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestApi";
import { PurchaseRequestQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestQueryKeys";
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";

type PurchaseRequestStoreState = {
  requests: PurchaseRequestRecord[];
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  refreshRecords: () => void;
};

export function usePurchaseRequestStore<TSelected = PurchaseRequestStoreState>(selector?: (state: PurchaseRequestStoreState) => TSelected) {
  const requestsQuery = useQuery({
    queryKey: PurchaseRequestQueryKeys.requests(),
    queryFn: fetchPurchaseRequests,
  });

  const state = useMemo<PurchaseRequestStoreState>(
    () => ({
      requests: requestsQuery.data ?? [],
      isLoading: requestsQuery.isLoading,
      isRefreshing: requestsQuery.isFetching && !requestsQuery.isLoading,
      lastSyncedAt: requestsQuery.dataUpdatedAt,
      refreshRecords: () => void requestsQuery.refetch(),
    }),
    [requestsQuery.data, requestsQuery.dataUpdatedAt, requestsQuery.isFetching, requestsQuery.isLoading, requestsQuery.refetch],
  );

  return selector ? selector(state) : (state as TSelected);
}
