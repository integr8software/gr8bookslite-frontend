"use client";

import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { CashVoucherSettingsPermissionCode } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherSettingsConstants";

/**
 * Cash Voucher Settings access: `CV_SETTINGS:update` grants viewing and saving; `CV:*` never grants it.
 * Admin and Super Admin keep full access, matching the backend reserved-role bypass.
 */
export function useCashVoucherSettingsAccess() {
  const accessToken = useAppStore((state) => state.accessToken);
  const isAuthSessionReady = useAppStore((state) => state.isAuthSessionReady);
  const profileQuery = useAuthProfileQuery({ accessToken, enabled: isAuthSessionReady });
  const role = ResolveAuthProfileEffectiveRole(profileQuery.data);
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
  const permissions = GetAuthProfileAccess(profileQuery.data)?.permissions ?? [];
  const hasPermission = permissions.some((permission) => {
    if (typeof permission === "string") return permission === `${CashVoucherSettingsPermissionCode}:update`;
    if (!permission || typeof permission !== "object") return false;
    const record = permission as { action?: unknown; code?: unknown; permissionCode?: unknown };
    return (record.code ?? record.permissionCode) === CashVoucherSettingsPermissionCode && record.action === "update";
  });

  return {
    canManage: isAdmin || hasPermission,
    isLoading: !isAuthSessionReady || (Boolean(accessToken) && profileQuery.isPending),
  };
}
