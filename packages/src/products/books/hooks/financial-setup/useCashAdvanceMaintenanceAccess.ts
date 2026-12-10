"use client";

import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";

export function useCashAdvanceMaintenanceAccess() {
  const accessToken = useAppStore((state) => state.accessToken);
  const isAuthSessionReady = useAppStore((state) => state.isAuthSessionReady);
  const profileQuery = useAuthProfileQuery({ accessToken, enabled: isAuthSessionReady });
  const role = ResolveAuthProfileEffectiveRole(profileQuery.data);
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
  const permissions = GetAuthProfileAccess(profileQuery.data)?.permissions;

  // Add and Import need CATM:create; Edit and status changes need CATM:update.
  const canCreate = isAdmin || hasCashAdvanceTypePermission(permissions, "create");
  const canEdit = isAdmin || hasCashAdvanceTypePermission(permissions, "update");
  const canView = canCreate || canEdit || hasCashAdvanceTypePermission(permissions, "view");

  return { canCreate, canEdit, canView, canExport: isAdmin || hasCashAdvanceTypePermission(permissions, "export"), isLoading: !isAuthSessionReady || (Boolean(accessToken) && profileQuery.isPending) };
}

function hasCashAdvanceTypePermission(permissions: unknown[] | undefined, action: string) {
  return (permissions ?? []).some((permission) => {
    if (typeof permission === "string") return permission === `CATM:${action}`;
    if (!permission || typeof permission !== "object") return false;
    const record = permission as { action?: unknown; code?: unknown; permissionCode?: unknown };
    return (record.code ?? record.permissionCode) === "CATM" && record.action === action;
  });
}
