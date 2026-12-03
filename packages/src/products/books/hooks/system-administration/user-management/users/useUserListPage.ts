"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useBranchUserRoleContext } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useBranchUserRoleContext";
import {
  GetBranchUserRoles,
  GetBranchUsers,
  UpdateBranchUserRole,
} from "@gr8books/frontend/products/books/services/system-administration/user-management/users/BranchUserApi";
import { AuthQueryKeys } from "@gr8books/frontend/platform/services/auth/AuthQueryKeys";
import { UserListQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/user-management/users/UserListQueryKeys";
import type { UserManagementRecord } from "@gr8books/frontend/products/books/types/user-management/UserManagementTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useUserListPage() {
  const queryClient = useQueryClient();
  const { accessToken, branchId, branchName, companyName, isLoadingBranchContext } = useBranchUserRoleContext();

  const branchUsersQuery = useQuery({
    enabled: Boolean(accessToken && branchId),
    queryKey: branchId ? UserListQueryKeys.branchUsers(branchId) : UserListQueryKeys.branchUsers(""),
    queryFn: async () => GetBranchUsers(branchId ?? ""),
  });

  const branchRolesQuery = useQuery({
    enabled: Boolean(accessToken && branchId),
    queryKey: branchId ? UserListQueryKeys.branchRoles(branchId) : UserListQueryKeys.branchRoles(""),
    queryFn: async () => GetBranchUserRoles(branchId ?? ""),
  });

  const updateBranchRoleMutation = useMutation({
    mutationFn: async ({ user, userRoleId }: { user: UserManagementRecord; userRoleId: string }) => {
      if (!branchId) {
        throw new Error("Select a branch before changing user roles.");
      }

      return UpdateBranchUserRole(branchId, user.id, userRoleId);
    },
    onSuccess: (updatedUser) => {
      if (branchId) {
        queryClient.setQueryData<UserManagementRecord[]>(UserListQueryKeys.branchUsers(branchId), (current = []) =>
          current.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
        );
      }
      queryClient.invalidateQueries({ queryKey: AuthQueryKeys.profiles() });

      toast.success("User role updated.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update user role. Please try again."));
    },
  });

  const description =
    branchName && companyName
      ? `Review users and assign roles for ${branchName} in ${companyName}.`
      : "Open this page from a company branch to review assigned users.";
  const users = branchUsersQuery.data ?? [];
  const userRoles = branchRolesQuery.data ?? [];
  const lastSyncedAt = Math.max(branchUsersQuery.dataUpdatedAt, branchRolesQuery.dataUpdatedAt);
  const isLoading = Boolean(branchId) && (branchUsersQuery.isLoading || branchRolesQuery.isLoading || isLoadingBranchContext);
  const isEmpty = !isLoading && users.length === 0;

  return {
    description,
    isEmpty,
    isLoading,
    isRoleUpdating: updateBranchRoleMutation.isPending,
    lastSyncedAt,
    onRoleChange: (user: UserManagementRecord, userRoleId: string) => {
      updateBranchRoleMutation.mutate({ user, userRoleId });
    },
    userRoles,
    users,
  };
}
