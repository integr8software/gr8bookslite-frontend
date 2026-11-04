"use client";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";


import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  createJournalVoucher,
  fetchJournalVoucher,
  fetchJournalVoucherLookups,
  fetchJournalVoucherNumberSuggestion,
  fetchJournalVouchers,
  type JournalVoucherPermissions,
  updateJournalVoucher,
  updateJournalVoucherStatus,
} from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import type {
  JournalVoucherRecord,
  JournalVoucherStatistics,
  JournalVoucherStatus,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

type JournalVoucherStoreState = {
  records: JournalVoucherRecord[];
  refreshRecords: () => void;
  addRecord: (record: JournalVoucherRecord) => Promise<void>;
  updateRecord: (record: JournalVoucherRecord) => Promise<void>;
  updateStatus: (recordId: string, status: JournalVoucherStatus) => void;
  permissions: JournalVoucherPermissions;
  statistics: JournalVoucherStatistics;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
};

const EmptyJournalVoucherPermissions: JournalVoucherPermissions = {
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

const EmptyJournalVoucherStatistics: JournalVoucherStatistics = {
  cancelledVouchers: 0,
  disapprovedVouchers: 0,
  draftVouchers: 0,
  forApprovalVouchers: 0,
  postedVouchers: 0,
  totalVouchers: 0,
};

export function useJournalVoucherStore<TSelected = JournalVoucherStoreState>(selector?: (state: JournalVoucherStoreState) => TSelected) {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryKey = JournalVoucherQueryKeys.records(activeCompanyId, activeBranchId);

  const recordsQuery = useQuery({
    queryKey,
    queryFn: () =>
      fetchJournalVouchers({
        branchUnitId: activeBranchId,
        limit: 500,
        sortBy: "documentDate",
        sortDirection: "desc",
      }),
    enabled: activeCompanyId !== null && activeBranchId !== null,
    retry: false,
  });

  const invalidateJournalVoucherQueries = useCallback(
    () => Promise.all([
      queryClient.invalidateQueries({
        queryKey: JournalVoucherQueryKeys.all(activeCompanyId, activeBranchId),
      }),
      queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() }),
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) }),
    ]),
    [activeBranchId, activeCompanyId, queryClient],
  );
  const refreshRecords = useCallback(() => {
    void invalidateJournalVoucherQueries();
  }, [invalidateJournalVoucherQueries]);

  const addRecordMutation = useMutation({
    mutationFn: (record: JournalVoucherRecord) => createJournalVoucher(record, activeBranchId),
    onSuccess: async () => {
      await invalidateJournalVoucherQueries();
      toast.success("Journal voucher saved.");
    },
    onError: () => {
      toast.error("Could not save journal voucher. Please try again.");
    },
  });

  const updateRecordMutation = useMutation({
    mutationFn: (record: JournalVoucherRecord) => updateJournalVoucher(record, activeBranchId),
    onSuccess: async () => {
      await invalidateJournalVoucherQueries();
      toast.success("Journal voucher updated.");
    },
    onError: () => {
      toast.error("Could not update journal voucher. Please try again.");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (input: { recordId: string; status: JournalVoucherStatus }) => updateJournalVoucherStatus(input),
    onSuccess: async () => {
      await invalidateJournalVoucherQueries();
      toast.success("Journal voucher status updated.");
    },
    onError: () => {
      toast.error("Could not update journal voucher status. Please try again.");
    },
  });

  const state = useMemo<JournalVoucherStoreState>(
    () => ({
      records: recordsQuery.data?.records ?? [],
      refreshRecords,
      addRecord: async (record) => { await addRecordMutation.mutateAsync(record); },
      updateRecord: async (record) => { await updateRecordMutation.mutateAsync(record); },
      updateStatus: (recordId, status) => updateStatusMutation.mutate({ recordId, status }),
      permissions: recordsQuery.data?.permissions ?? EmptyJournalVoucherPermissions,
      statistics: recordsQuery.data?.statistics ?? EmptyJournalVoucherStatistics,
      isLoading: recordsQuery.isLoading,
      isRefreshing: recordsQuery.isFetching && !recordsQuery.isLoading,
      lastSyncedAt: recordsQuery.dataUpdatedAt,
      isMutating: addRecordMutation.isPending || updateRecordMutation.isPending || updateStatusMutation.isPending,
    }),
    [
      addRecordMutation,
      refreshRecords,
      recordsQuery.data,
      recordsQuery.dataUpdatedAt,
      recordsQuery.isFetching,
      recordsQuery.isLoading,
      updateRecordMutation,
      updateStatusMutation,
    ],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useJournalVoucherDetail(recordId?: string) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: recordId
      ? JournalVoucherQueryKeys.detail(activeCompanyId, activeBranchId, recordId)
      : JournalVoucherQueryKeys.all(activeCompanyId, activeBranchId),
    queryFn: () => fetchJournalVoucher(recordId as string, activeBranchId),
    enabled: activeCompanyId !== null && Boolean(recordId),
  });
}

export function useJournalVoucherNumberSuggestion(enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: JournalVoucherQueryKeys.numberSuggestion(activeCompanyId, activeBranchId),
    queryFn: () => fetchJournalVoucherNumberSuggestion(activeBranchId),
    enabled: enabled && activeCompanyId !== null,
  });
}

export function useJournalVoucherLookups() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: JournalVoucherQueryKeys.lookups(activeCompanyId, activeBranchId),
    queryFn: fetchJournalVoucherLookups,
    enabled: activeCompanyId !== null,
  });
}
