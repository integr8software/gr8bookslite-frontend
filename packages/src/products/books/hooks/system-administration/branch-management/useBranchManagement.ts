"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  mapWorkspaceCompaniesToBranchManagementBranches,
} from "@gr8books/frontend/products/books/data/system-administration/branch-management/BranchManagementData";
import type { MainBranch } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import { BranchManagementQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/branch-management/BranchManagementQueryKeys";
import {
  GetWorkspaceCompanies,
} from "@gr8books/frontend/platform/services/workspace/companies/WorkspaceCompanyApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type BranchManagementStoreState = {
  branches: MainBranch[];
  addBranch: (branch: MainBranch) => void;
  updateBranch: (branch: MainBranch) => void;
  deleteBranch: (branchId: string) => void;
  isLoading: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
};

export function useBranchManagementStore<TSelected = BranchManagementStoreState>(
  selector?: (state: BranchManagementStoreState) => TSelected,
) {
  const queryClient = useQueryClient();
  const branchesQuery = useQuery({
    queryKey: BranchManagementQueryKeys.branches(),
    queryFn: async () =>
      mapWorkspaceCompaniesToBranchManagementBranches(
        await GetWorkspaceCompanies(),
      ),
  });

  function updateCachedBranches(
    updater: (branches: MainBranch[]) => MainBranch[],
  ) {
    queryClient.setQueryData<MainBranch[]>(
      BranchManagementQueryKeys.branches(),
      (currentBranches = []) => updater(currentBranches),
    );
  }

  const addBranchMutation = useMutation({
    mutationFn: async (branch: MainBranch) => branch,
    onSuccess: (branch) => {
      updateCachedBranches((branches) => [...branches, branch]);
      toast.success("Branch created.");
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not create branch. Please try again."));
    },
  });

  const updateBranchMutation = useMutation({
    mutationFn: async (branch: MainBranch) => branch,
    onSuccess: (branch) => {
      updateCachedBranches((branches) =>
        branches.map((currentBranch) =>
          currentBranch.id === branch.id ? branch : currentBranch,
        ),
      );
      toast.success("Branch updated.");
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not update branch. Please try again."));
    },
  });

  const deleteBranchMutation = useMutation({
    mutationFn: async (branchId: string) => branchId,
    onSuccess: (branchId) => {
      updateCachedBranches((branches) =>
        branches.filter((branch) => branch.id !== branchId),
      );
      toast.success("Branch deleted.");
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not delete branch. Please try again."));
    },
  });

  const state = useMemo<BranchManagementStoreState>(
    () => ({
      branches: branchesQuery.data ?? [],
      addBranch: (branch) => addBranchMutation.mutate(branch),
      updateBranch: (branch) => updateBranchMutation.mutate(branch),
      deleteBranch: (branchId) => deleteBranchMutation.mutate(branchId),
      isLoading: branchesQuery.isLoading,
      lastSyncedAt: branchesQuery.dataUpdatedAt,
      isMutating:
        addBranchMutation.isPending ||
        updateBranchMutation.isPending ||
        deleteBranchMutation.isPending,
    }),
    [
      addBranchMutation,
      branchesQuery.data,
      branchesQuery.dataUpdatedAt,
      branchesQuery.isLoading,
      deleteBranchMutation,
      updateBranchMutation,
    ],
  );

  return selector ? selector(state) : (state as TSelected);
}
