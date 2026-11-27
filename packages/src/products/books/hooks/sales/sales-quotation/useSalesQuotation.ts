"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SalesQuotationQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-quotation/SalesQuotationQueryKeys";
import { SalesOrderQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-order/SalesOrderQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  createSalesQuotation,
  deleteSalesQuotation,
  fetchSalesQuotations,
  updateSalesQuotation,
} from "@gr8books/frontend/products/books/services/sales/sales-quotation/SalesQuotationApi";
import type { SalesQuotationRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";

type SalesQuotationStoreState = {
  requests: SalesQuotationRecord[];
  addRequest: (request: SalesQuotationRecord, branchUnitId: number) => Promise<SalesQuotationRecord>;
  updateRequest: (request: SalesQuotationRecord, branchUnitId: number) => Promise<SalesQuotationRecord>;
  deleteRequest: (requestId: string) => Promise<void>;
  isLoading: boolean;
  isFetching: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
};

export function useSalesQuotationStore<TSelected = SalesQuotationStoreState>(selector?: (state: SalesQuotationStoreState) => TSelected) {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const queryKey = SalesQuotationQueryKeys.requests(activeCompanyId);
  const requestsQuery = useQuery({
    queryKey,
    queryFn: fetchSalesQuotations,
    enabled: activeCompanyId !== null,
  });

  const createMutation = useMutation({
    mutationFn: ({ request, branchUnitId }: { request: SalesQuotationRecord; branchUnitId: number }) => createSalesQuotation(request, branchUnitId),
    onSuccess: (saved) => queryClient.setQueryData<SalesQuotationRecord[]>(queryKey, (current = []) => [saved, ...current]),
  });
  const updateMutation = useMutation({
    mutationFn: ({ request, branchUnitId }: { request: SalesQuotationRecord; branchUnitId: number }) => updateSalesQuotation(request, branchUnitId),
    onSuccess: (saved) => {
      queryClient.setQueryData<SalesQuotationRecord[]>(queryKey, (current = []) =>
        current.map((request) => (request.id === saved.id ? saved : request)),
      );
      // A quotation edit also updates its linked Sales Order lines on the server.
      void queryClient.invalidateQueries({ queryKey: SalesOrderQueryKeys.orders(activeCompanyId) });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteSalesQuotation,
    onSuccess: (_result, requestId) =>
      queryClient.setQueryData<SalesQuotationRecord[]>(queryKey, (current = []) =>
        current.filter((request) => request.id !== requestId),
      ),
  });

  const state = useMemo<SalesQuotationStoreState>(
    () => ({
      requests: requestsQuery.data ?? [],
      addRequest: (request, branchUnitId) => createMutation.mutateAsync({ request, branchUnitId }),
      updateRequest: (request, branchUnitId) => updateMutation.mutateAsync({ request, branchUnitId }),
      deleteRequest: async (requestId) => {
        await deleteMutation.mutateAsync(requestId);
      },
      isLoading: requestsQuery.isLoading,
      isFetching: requestsQuery.isFetching,
      lastSyncedAt: requestsQuery.dataUpdatedAt,
      isMutating: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
    }),
    [createMutation, deleteMutation, requestsQuery.data, requestsQuery.dataUpdatedAt, requestsQuery.isFetching, requestsQuery.isLoading, updateMutation],
  );

  return selector ? selector(state) : (state as TSelected);
}
