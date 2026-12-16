"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { fetchModuleSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";

/** The Chart of Accounts code format from Module Settings; undefined while it loads. */
export function useChartAccountCodeSettings() {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const query = useQuery({ queryKey: ModuleSettingsQueryKeys.settings(companyId, null), queryFn: () => fetchModuleSettings(null) });
  return query.data?.chartOfAccounts;
}
