import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export type CashAdvanceSettings = {
  dueOffset: number;
  dueOffsetUnit: "HOURS" | "DAYS";
  defaultLimit: number | null;
  allowPartyLimitOverride: boolean;
  allowConcurrentRequests: boolean;
};

export type ModuleSettingsData = {
  modules: { code: string; name: string; description: string | null }[];
  cashAdvance: CashAdvanceSettings;
};

export async function fetchModuleSettings(): Promise<ModuleSettingsData> {
  return (await ApiClient.get<ModuleSettingsData>("/system-administration/module-settings")).data;
}

export async function saveCashAdvanceSettings(settings: CashAdvanceSettings): Promise<CashAdvanceSettings> {
  const response = await ApiClient.put<{ cashAdvance: CashAdvanceSettings }>(
    "/system-administration/module-settings/cash-advance",
    settings,
  );
  return response.data.cashAdvance;
}
