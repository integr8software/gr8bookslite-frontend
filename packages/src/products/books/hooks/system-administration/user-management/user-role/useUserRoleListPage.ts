"use client";

import { useMemo, useState } from "react";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type PaginationState, type SortingState } from "@tanstack/react-table";
import { UserRoleHref, UserRoleTableColumns } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import type { UserRoleRecord as RoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/user-role/UserRoleData";
import {
  getNextUserStatus,
  type UserRoleRecord,
} from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import { useBranchUserRoleContext } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useBranchUserRoleContext";
import { useBranchUserRoles } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useBranchUserRoles";
import { useUpdateBranchUserRoleStatus } from "@gr8books/frontend/products/books/hooks/system-administration/user-management/user-role/useUpdateBranchUserRoleStatus";

const EmptyUserRoles: RoleRecord[] = [];

export function useUserRoleListPage() {
  const { accessToken, branchId, branchName, companyName, isLoadingBranchContext } = useBranchUserRoleContext();
  const [pendingStatusRole, setPendingStatusRole] = useState<UserRoleRecord | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([{ id: "name", desc: false }]);
  const userRolesQuery = useBranchUserRoles({ accessToken, branchId });
  const statusMutation = useUpdateBranchUserRoleStatus(branchId, () => setPendingStatusRole(null));
  const userRoles = userRolesQuery.data ?? EmptyUserRoles;
  const filteredRoles = useMemo(() => userRoles.filter((role) =>
    (statusFilter === "All" || role.status === statusFilter) &&
    [role.name, role.description].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  ), [query, statusFilter, userRoles]);
  const columns = useMemo<ColumnDef<RoleRecord>[]>(() => UserRoleTableColumns.map((column) => ({
    id: column.key,
    accessorFn: (role) => {
      switch (column.key) {
        case "name": return role.name;
        case "description": return role.description;
        case "accessRoles": return role.accessRoles.length;
        case "status": return role.status;
        case "actions": return "";
      }
    },
    header: column.label,
    meta: { className: column.className },
    enableSorting: column.key !== "actions",
  })), []);
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRoles, columns, state: { pagination, sorting },
    onPaginationChange: setPagination, onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(), getPaginationRowModel: getPaginationRowModel(), getSortedRowModel: getSortedRowModel(),
  });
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
    lastSyncedAt: userRolesQuery.dataUpdatedAt,
    isMutating: statusMutation.isPending,
    pendingNextStatus,
    pendingStatusLabel: pendingNextStatus === "Inactive" ? "Set as Inactive" : "Set as Active",
    pendingStatusRole,
    retryLoad: () => userRolesQuery.refetch(),
    query,
    setQuery: (value: string) => { setQuery(value); table.setPageIndex(0); },
    statusFilter,
    setStatusFilter: (value: string) => { setStatusFilter(value); table.setPageIndex(0); },
    resetFilters: () => { setQuery(""); setStatusFilter("All"); table.setPageIndex(0); },
    table,
    setPendingStatusRole,
    userRoles,
    confirmStatusChange: () => {
      if (pendingStatusRole) {
        statusMutation.mutate({ role: pendingStatusRole, nextStatus: pendingNextStatus });
      }
    },
  };
}
