"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  listPostDatedChecks,
  updatePostDatedCheckStatus,
} from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckService";
import { PostDatedCheckQueryKeys } from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckQueryKeys";
import type { PostDatedCheckStatus } from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function usePostDatedCheckOverviewPage() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const recordsQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.list(activeCompanyId, activeBranchId),
    queryFn: () => listPostDatedChecks(activeBranchId),
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: PostDatedCheckStatus }) => updatePostDatedCheckStatus(id, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PostDatedCheckQueryKeys.all });
      toast.success("Registry status updated.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not update status.")),
  });
  const records = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return (recordsQuery.data?.registries ?? []).filter((record) =>
      [
        record.registryNo,
        record.partyCode,
        record.partyName,
        record.remarks,
        ...record.details.flatMap((line) => [line.pdcBank, line.pdcNo, line.referenceNo]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch),
    );
  }, [recordsQuery.data?.registries, search]);

  return {
    error: recordsQuery.error,
    isLoading: recordsQuery.isLoading,
    isStatusPending: statusMutation.isPending,
    records,
    search,
    setSearch,
    statistics: recordsQuery.data?.statistics,
    updateStatus: (id: string, status: PostDatedCheckStatus) => statusMutation.mutate({ id, status }),
  };
}
