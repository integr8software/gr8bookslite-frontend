"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { UserRoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import { UpdateBranchRoleStatus } from "@gr8books/frontend/products/books/services/system-administration/user-management/user-role/BranchUserRoleApi";
import { UserRoleQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/user-management/user-role/UserRoleQueryKeys";
import { UserListQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/user-management/users/UserListQueryKeys";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type UpdateRoleStatusVariables = {
  role: UserRoleRecord;
  nextStatus: UserRoleRecord["status"];
};

export function useUpdateBranchUserRoleStatus(branchId: string | null | undefined, onSuccess?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ role, nextStatus }: UpdateRoleStatusVariables) => {
      if (!branchId) {
        throw new Error("Select a branch before changing user roles.");
      }

      return UpdateBranchRoleStatus(branchId, role.id, nextStatus === "Active");
    },
    onSuccess: (updatedRole) => {
      if (branchId) {
        queryClient.setQueryData<UserRoleRecord[]>(UserRoleQueryKeys.branchRoles(branchId), (current = []) =>
          current.map((role) => (role.id === updatedRole.id ? updatedRole : role)),
        );
        queryClient.invalidateQueries({
          queryKey: UserListQueryKeys.branchRoles(branchId),
        });
      }

      toast.success("User role status updated.");
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update user role status."));
    },
  });
}
