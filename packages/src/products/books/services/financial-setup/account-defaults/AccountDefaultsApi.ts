import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  AccountDefaultMapping,
  AccountDefaultRole,
  AccountDefaultsScope,
} from "@gr8books/frontend/products/books/types/financial-setup/account-defaults/AccountDefaultsTypes";

const AccountDefaultsPaths: Record<AccountDefaultsScope, string> = {
  general: "/financial-setup/account-defaults",
  cashVoucher: "/system-administration/module-settings/cash-voucher",
  setup: "/financial-setup/accounting-setup/default-accounts",
};

export const AccountDefaultsQueryKeys = {
  all: ["account-defaults"] as const,
  scope: (scope: AccountDefaultsScope) => ["account-defaults", scope] as const,
};

export async function fetchAccountDefaults(scope: AccountDefaultsScope): Promise<AccountDefaultRole[]> {
  const response = await ApiClient.get<{ roles: AccountDefaultRole[] }>(AccountDefaultsPaths[scope]);
  return response.data.roles;
}

export async function saveAccountDefaults(scope: AccountDefaultsScope, mappings: AccountDefaultMapping[]) {
  const response = await ApiClient.put<{ message: string; roles: AccountDefaultRole[] }>(AccountDefaultsPaths[scope], { mappings });
  return response.data;
}
