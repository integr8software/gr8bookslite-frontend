"use client";

import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  createCreditMemo,
  fetchCreditMemo,
  fetchCreditMemoLookups,
  fetchCreditMemoNumberSuggestion,
  fetchCreditMemos,
  type CreditMemoPermissions,
  updateCreditMemo,
  updateCreditMemoStatus,
} from "@gr8books/frontend/products/books/services/general-journal/credit-memo/CreditMemoService";
import axios from "axios";
import { CreditMemoQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/credit-memo/CreditMemoQueryKeys";
import type {
  CreditMemoRecord,
  CreditMemoStatistics,
  CreditMemoStatus,
} from "@gr8books/frontend/products/books/types/general-journal/credit-memo/CreditMemoTypes";

type CreditMemoStoreState = {
  records: CreditMemoRecord[];
  refreshRecords: () => void;
  addRecord: (record: CreditMemoRecord) => Promise<CreditMemoRecord>;
  updateRecord: (record: CreditMemoRecord) => Promise<CreditMemoRecord>;
  updateStatus: (recordId: string, status: CreditMemoStatus) => Promise<CreditMemoRecord>;
  findRecord: (recordId?: string) => CreditMemoRecord | undefined;
  permissions: CreditMemoPermissions;
  statistics: CreditMemoStatistics;
  isLoading: boolean;
  isRefreshing: boolean;
  isMutating: boolean;
};

const EmptyCreditMemoPermissions: CreditMemoPermissions = {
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

const EmptyCreditMemoStatistics: CreditMemoStatistics = {
  cancelledVouchers: 0,
  disapprovedVouchers: 0,
  draftVouchers: 0,
  forApprovalVouchers: 0,
  postedVouchers: 0,
  totalVouchers: 0,
};

export function useCreditMemoStore<TSelected = CreditMemoStoreState>(
  selector?: (state: CreditMemoStoreState) => TSelected,
) {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryKey = CreditMemoQueryKeys.records(activeCompanyId, activeBranchId);

  const recordsQuery = useQuery({
    queryKey,
    queryFn: () =>
      fetchCreditMemos({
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
        queryKey: CreditMemoQueryKeys.all(activeCompanyId, activeBranchId),
      }),
    [activeBranchId, activeCompanyId, queryClient],
  );

  const refreshRecords = useCallback(() => {
    void invalidateQueries();
  }, [invalidateQueries]);

  const addRecordMutation = useMutation({
    mutationFn: (record: CreditMemoRecord) => createCreditMemo(record, activeBranchId),
    onSuccess: async () => {
      await invalidateQueries();
      toast.success("Credit memo created successfully.");
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : err instanceof Error
          ? err.message
          : undefined;
      toast.error(message || "Could not save credit memo. Please try again.");
    },
  });

  const updateRecordMutation = useMutation({
    mutationFn: (record: CreditMemoRecord) => updateCreditMemo(record, activeBranchId),
    onSuccess: async () => {
      await invalidateQueries();
      toast.success("Credit memo updated successfully.");
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : err instanceof Error
          ? err.message
          : undefined;
      toast.error(message || "Could not update credit memo. Please try again.");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (input: { recordId: string; status: CreditMemoStatus }) => updateCreditMemoStatus(input),
    onSuccess: async () => {
      await invalidateQueries();
      toast.success("Credit memo status updated.");
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : err instanceof Error
          ? err.message
          : undefined;
      toast.error(message || "Could not update credit memo status.");
    },
  });

  const records = recordsQuery.data?.records ?? [];
  const state: CreditMemoStoreState = {
    records,
    refreshRecords,
    addRecord: async (record: CreditMemoRecord) => addRecordMutation.mutateAsync(record),
    updateRecord: async (record: CreditMemoRecord) => updateRecordMutation.mutateAsync(record),
    updateStatus: async (recordId: string, status: CreditMemoStatus) =>
      updateStatusMutation.mutateAsync({ recordId, status }),
    findRecord: (recordId?: string) => records.find((r) => r.id === recordId),
    permissions: recordsQuery.data?.permissions ?? EmptyCreditMemoPermissions,
    statistics: recordsQuery.data?.statistics ?? EmptyCreditMemoStatistics,
    isLoading: recordsQuery.isLoading,
    isRefreshing: recordsQuery.isFetching,
    isMutating: addRecordMutation.isPending || updateRecordMutation.isPending || updateStatusMutation.isPending,
  };

  return selector ? selector(state) : (state as TSelected);
}

export function useCreditMemoDetail(id?: string | null) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: CreditMemoQueryKeys.detail(activeCompanyId, activeBranchId, id ?? "no-id"),
    queryFn: () => fetchCreditMemo(id!, activeBranchId),
    enabled: Boolean(id && activeCompanyId !== null && activeBranchId !== null),
  });
}

export function useCreditMemoLookups() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: CreditMemoQueryKeys.lookups(activeCompanyId, activeBranchId),
    queryFn: () => fetchCreditMemoLookups(),
    enabled: activeCompanyId !== null,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreditMemoNumberSuggestion(enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: CreditMemoQueryKeys.numberSuggestion(activeCompanyId, activeBranchId),
    queryFn: () => fetchCreditMemoNumberSuggestion(activeBranchId),
    enabled: enabled && activeCompanyId !== null && activeBranchId !== null,
  });
}
