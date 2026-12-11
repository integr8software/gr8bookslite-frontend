"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatTermDuration } from "@gr8books/frontend/products/books/data/financial-setup/payment-terms/PaymentTermsDisplay";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { fetchTermOptions } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsApi";
import { PaymentTermsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsQueryKeys";
import type { PaymentTermsPermissions } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";

const EmptyTermPermissions: PaymentTermsPermissions = {
  canCreate: false,
  canExport: false,
  canImport: false,
  canUpdate: false,
  canView: false,
};

const ReservedRoleTermPermissions: PaymentTermsPermissions = {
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
    queryKey: PaymentTermsQueryKeys.options(includeHours),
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
