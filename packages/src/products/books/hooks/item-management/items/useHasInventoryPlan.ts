"use client";

import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { HasAuthProfileEnabledModule } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";

/** Warehouses is an inventory-only module, so only plans that include inventory enable it. */
const InventoryPlanModuleCode = "WM";

export function useHasInventoryPlan() {
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });

  return HasAuthProfileEnabledModule(authProfileQuery.data, InventoryPlanModuleCode);
}
