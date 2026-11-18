"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatTermDuration } from "@gr8books/frontend/products/books/data/financial-maintenance/terms-maintenance/TermsMaintenanceDisplay";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { fetchTermOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/terms-maintenance/TermsMaintenanceApi";
import { TermsMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/terms-maintenance/TermsMaintenanceQueryKeys";
import type { TermsMaintenancePermissions } from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";

const EmptyTermPermissions: TermsMaintenancePermissions = {
  canCreate: false,
  canExport: false,
  canImport: false,
  canUpdate: false,
  canView: false,
};

const ReservedRoleTermPermissions: TermsMaintenancePermissions = {
  canCreate: true,
  canExport: true,
  canImport: true,
  canUpdate: true,
  canView: true,
};

export function useTermDropdownOptions({ includeHours = false }: { includeHours?: boolean } = {}) {
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const termsQuery = useQuery({
    queryKey: TermsMaintenanceQueryKeys.options(includeHours),
    queryFn: () => fetchTermOptions(includeHours),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
  const hasReservedRoleAccess = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";
  const canCreateTerm =
    hasReservedRoleAccess || hasModulePermission(GetAuthProfileAccess(authProfileQuery.data)?.permissions, "TM", "create");

  const options = useMemo(
    () =>
      (termsQuery.data?.terms ?? [])
        .map((term) => ({
          description: formatTermDuration(term),
          name: term.name,
          value: term.id,
        }))
        .sort((first, second) => first.name.localeCompare(second.name, undefined, { numeric: true, sensitivity: "base" })),
    [termsQuery.data],
  );

  return {
    ...termsQuery,
    options,
    permissions: hasReservedRoleAccess ? ReservedRoleTermPermissions : { ...EmptyTermPermissions, canCreate: canCreateTerm },
    terms: termsQuery.data?.terms ?? [],
  };
}

function hasModulePermission(permissions: unknown[] | undefined, moduleCode: string, action: string) {
  const permissionKey = `${moduleCode}:${action}`;

  return (permissions ?? []).some((permission) => {
    if (typeof permission === "string") {
      return permission === permissionKey;
    }

    if (!permission || typeof permission !== "object") {
      return false;
    }

    const record = permission as {
      action?: unknown;
      code?: unknown;
      permissionCode?: unknown;
    };
    const code = record.code ?? record.permissionCode;

    return code === moduleCode && record.action === action;
  });
}
