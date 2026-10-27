"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  createDebitMemo,
  fetchDebitMemo,
  fetchDebitMemoLookups,
  fetchDebitMemoNumberSuggestion,
  fetchDebitMemos,
  type DebitMemoPermissions,
  updateDebitMemo,
  updateDebitMemoStatus,
} from "@gr8books/frontend/products/books/services/general-journal/debit-memo/DebitMemoService";
import axios from "axios";
import { DebitMemoQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/debit-memo/DebitMemoQueryKeys";
import type {
  DebitMemoRecord,
  DebitMemoStatistics,
  DebitMemoStatus,
} from "@gr8books/frontend/products/books/types/general-journal/debit-memo/DebitMemoTypes";

type DebitMemoStoreState = {
  records: DebitMemoRecord[];
  refreshRecords: () => void;
  addRecord: (record: DebitMemoRecord) => Promise<DebitMemoRecord>;
  updateRecord: (record: DebitMemoRecord) => Promise<DebitMemoRecord>;
  updateStatus: (recordId: string, status: DebitMemoStatus) => Promise<DebitMemoRecord>;
  findRecord: (recordId?: string) => DebitMemoRecord | undefined;
  permissions: DebitMemoPermissions;
  statistics: DebitMemoStatistics;
  isLoading: boolean;
  isRefreshing: boolean;
  isMutating: boolean;
};

const EmptyDebitMemoPermissions: DebitMemoPermissions = {
  canApprove: false,
  canCancel: false,
  canCreate: false,
  canDisapprove: false,
  canExport: false,
  canPost: false,
  canSubmitForApproval: false,
  canUncancel: false,
  canUpdate: false,
  canView: false,
};

const EmptyDebitMemoStatistics: DebitMemoStatistics = {
  cancelledVouchers: 0,
  disapprovedVouchers: 0,
  draftVouchers: 0,
  forApprovalVouchers: 0,
  postedVouchers: 0,
  totalVouchers: 0,
};

export function useDebitMemoStore<TSelected = DebitMemoStoreState>(
  selector?: (state: DebitMemoStoreState) => TSelected,
) {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryKey = DebitMemoQueryKeys.records(activeCompanyId, activeBranchId);

  const recordsQuery = useQuery({
    queryKey,
    queryFn: () =>
      fetchDebitMemos({
        branchUnitId: activeBranchId,
        limit: 500,
        sortBy: "documentDate",
        sortDirection: "desc",
      }),
    enabled: activeCompanyId !== null && activeBranchId !== null,
    retry: false,
  });

  const invalidateQueries = useCallback(
    () =>
      queryClient.invalidateQueries({
        queryKey: DebitMemoQueryKeys.all(activeCompanyId, activeBranchId),
      }),
    [activeBranchId, activeCompanyId, queryClient],
  );

  const refreshRecords = useCallback(() => {
    void invalidateQueries();
  }, [invalidateQueries]);

  const addRecordMutation = useMutation({
    mutationFn: (record: DebitMemoRecord) => createDebitMemo(record, activeBranchId),
    onSuccess: async () => {
      await invalidateQueries();
      toast.success("Debit memo created successfully.");
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : err instanceof Error
          ? err.message
          : undefined;
      toast.error(message || "Could not save debit memo. Please try again.");
    },
  });

  const updateRecordMutation = useMutation({
    mutationFn: (record: DebitMemoRecord) => updateDebitMemo(record, activeBranchId),
    onSuccess: async () => {
      await invalidateQueries();
      toast.success("Debit memo updated successfully.");
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : err instanceof Error
          ? err.message
          : undefined;
      toast.error(message || "Could not update debit memo. Please try again.");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (input: { recordId: string; status: DebitMemoStatus }) => updateDebitMemoStatus(input),
    onSuccess: async () => {
      await invalidateQueries();
      toast.success("Debit memo status updated.");
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : err instanceof Error
          ? err.message
          : undefined;
      toast.error(message || "Could not update debit memo status.");
    },
  });

  const records = recordsQuery.data?.records ?? [];
  const state: DebitMemoStoreState = {
    records,
    refreshRecords,
    addRecord: async (record: DebitMemoRecord) => addRecordMutation.mutateAsync(record),
    updateRecord: async (record: DebitMemoRecord) => updateRecordMutation.mutateAsync(record),
    updateStatus: async (recordId: string, status: DebitMemoStatus) =>
      updateStatusMutation.mutateAsync({ recordId, status }),
    findRecord: (recordId?: string) => records.find((r) => r.id === recordId),
    permissions: recordsQuery.data?.permissions ?? EmptyDebitMemoPermissions,
    statistics: recordsQuery.data?.statistics ?? EmptyDebitMemoStatistics,
    isLoading: recordsQuery.isLoading,
    isRefreshing: recordsQuery.isFetching,
    isMutating: addRecordMutation.isPending || updateRecordMutation.isPending || updateStatusMutation.isPending,
  };

  return selector ? selector(state) : (state as TSelected);
}

export function useDebitMemoDetail(id?: string | null) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: DebitMemoQueryKeys.detail(activeCompanyId, activeBranchId, id ?? "no-id"),
    queryFn: () => fetchDebitMemo(id!, activeBranchId),
    enabled: Boolean(id && activeCompanyId !== null && activeBranchId !== null),
  });
}

export function useDebitMemoLookups() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: DebitMemoQueryKeys.lookups(activeCompanyId, activeBranchId),
    queryFn: () => fetchDebitMemoLookups(),
    enabled: activeCompanyId !== null,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDebitMemoNumberSuggestion(enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: DebitMemoQueryKeys.numberSuggestion(activeCompanyId, activeBranchId),
    queryFn: () => fetchDebitMemoNumberSuggestion(activeBranchId),
    enabled: enabled && activeCompanyId !== null && activeBranchId !== null,
  });
}
