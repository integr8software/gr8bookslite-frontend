"use client";

import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { CashAdvanceSettingsPermissionCode } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceSettingsConstants";

/**
 * Cash Advance Settings access. One permission (`CA_SETTINGS:update`) grants viewing, editing
 * and saving; `CA:*` and `MS:*` never grant it. Admin and Super Admin keep full access, matching
 * the backend reserved-role bypass. The backend enforces the same rule on every settings API.
 */
export function useCashAdvanceSettingsAccess() {
  const accessToken = useAppStore((state) => state.accessToken);
  const isAuthSessionReady = useAppStore((state) => state.isAuthSessionReady);
  const profileQuery = useAuthProfileQuery({ accessToken, enabled: isAuthSessionReady });
  const role = ResolveAuthProfileEffectiveRole(profileQuery.data);
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
  const canManage = isAdmin || hasCashAdvanceSettingsPermission(GetAuthProfileAccess(profileQuery.data)?.permissions);

  return {
    canManage,
    // Kept for components that distinguish view and edit (e.g. the embedded employee limit list).
    canView: canManage,
    canEdit: canManage,
    isLoading: !isAuthSessionReady || (Boolean(accessToken) && profileQuery.isPending),
  };
}

function hasCashAdvanceSettingsPermission(permissions: unknown[] | undefined) {
  return (permissions ?? []).some((permission) => {
    if (typeof permission === "string") return permission === `${CashAdvanceSettingsPermissionCode}:update`;
    if (!permission || typeof permission !== "object") return false;
    const record = permission as { action?: unknown; code?: unknown; permissionCode?: unknown };
    return (record.code ?? record.permissionCode) === CashAdvanceSettingsPermissionCode && record.action === "update";
  });
}
