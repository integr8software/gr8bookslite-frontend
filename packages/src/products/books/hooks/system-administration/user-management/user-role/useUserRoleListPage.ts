"use client";

import { useState } from "react";
import { UserRoleHref } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import {
  getNextUserStatus,
  type UserRoleRecord,
} from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import { useBranchUserRoleContext } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useBranchUserRoleContext";
import { useBranchUserRoles } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useBranchUserRoles";
import { useUpdateBranchUserRoleStatus } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useUpdateBranchUserRoleStatus";

export function useUserRoleListPage() {
  const { accessToken, branchId, branchName, companyName, isLoadingBranchContext } = useBranchUserRoleContext();
  const [pendingStatusRole, setPendingStatusRole] = useState<UserRoleRecord | null>(null);
  const userRolesQuery = useBranchUserRoles({ accessToken, branchId });
  const statusMutation = useUpdateBranchUserRoleStatus(branchId, () => setPendingStatusRole(null));
  const userRoles = userRolesQuery.data ?? [];
  const isLoading = isLoadingBranchContext || userRolesQuery.isLoading;
  const isError = userRolesQuery.isError;
  const pendingNextStatus = pendingStatusRole
    ? getNextUserStatus(pendingStatusRole.status)
    : "Inactive";

  return {
    addHref: `${UserRoleHref}/add`,
    description:
      branchName && companyName
        ? `Maintain access role templates for ${branchName} in ${companyName}.`
        : "Maintain access role templates for the active branch.",
    isEmpty: !isLoading && !isError && userRoles.length === 0,
    isError,
    isLoading,
    isMutating: statusMutation.isPending,
    pendingNextStatus,
    pendingStatusLabel: pendingNextStatus === "Inactive" ? "Set as Inactive" : "Set as Active",
    pendingStatusRole,
    retryLoad: () => userRolesQuery.refetch(),
    setPendingStatusRole,
    userRoles,
    confirmStatusChange: () => {
      if (pendingStatusRole) {
        statusMutation.mutate({ role: pendingStatusRole, nextStatus: pendingNextStatus });
      }
    },
  };
}
