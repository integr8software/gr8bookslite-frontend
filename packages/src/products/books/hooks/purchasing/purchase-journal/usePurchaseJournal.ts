"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPurchaseJournals } from "@gr8books/frontend/products/books/services/purchasing/purchase-journal/PurchaseJournalApi";
import { PurchaseJournalQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-journal/PurchaseJournalQueryKeys";

export function usePurchaseJournalStore() {
  const recordsQuery = useQuery({
    queryKey: PurchaseJournalQueryKeys.records(),
    queryFn: fetchPurchaseJournals,
  });

  return useMemo(
    () => ({
      records: recordsQuery.data ?? [],
      isLoading: recordsQuery.isLoading,
      isRefreshing: recordsQuery.isFetching && !recordsQuery.isLoading,
      lastSyncedAt: recordsQuery.dataUpdatedAt,
      refreshRecords: () => void recordsQuery.refetch(),
    }),
    [recordsQuery.data, recordsQuery.dataUpdatedAt, recordsQuery.isFetching, recordsQuery.isLoading, recordsQuery.refetch],
  );
}
