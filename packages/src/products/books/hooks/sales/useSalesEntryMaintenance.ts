import { useState } from "react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { useDiscountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/discounts/useDiscounts";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";

type SalesEntryMaintenanceDrawer =
  | { type: "item"; rowId: string }
  | { type: "discount"; rowId: string; mode?: "add" | "edit"; discount?: Discount };

export function useSalesEntryMaintenance() {
  const [drawer, setDrawer] = useState<SalesEntryMaintenanceDrawer>();
  const accessToken = useAppStore((state) => state.accessToken);
  const { data: profile } = useAuthProfileQuery({ accessToken });
  const role = ResolveAuthProfileEffectiveRole(profile);
  const permissions = GetAuthProfileAccess(profile)?.permissions ?? [];
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
  const hasCreateGrant = (moduleCode: string) => isAdmin || permissions.some((permission) => {
    if (typeof permission === "string") return permission === `${moduleCode}:create`;
    if (!permission || typeof permission !== "object") return false;
    const grant = permission as { code?: string; permissionCode?: string; action?: string };
    return (grant.code ?? grant.permissionCode) === moduleCode && grant.action === "create";
  });
  const { permissions: discounts } = useDiscountsStore();
  return {
    drawer,
    setDrawer,
    canCreateItem: hasCreateGrant("I"),
    canCreateService: hasCreateGrant("SM"),
    canCreateDiscount: discounts.canCreate,
  };
}
