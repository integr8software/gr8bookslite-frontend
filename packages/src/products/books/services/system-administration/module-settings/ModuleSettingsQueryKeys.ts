export const ModuleSettingsQueryKeys = {
  all: ["module-settings"] as const,
  settings: (companyId: number | null, branchUnitId: number | null) =>
    [...ModuleSettingsQueryKeys.all, companyId, branchUnitId] as const,
};
