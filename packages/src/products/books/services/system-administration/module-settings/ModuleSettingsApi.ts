import {
  moduleSettingsControllerListV1,
  moduleSettingsControllerSaveCashAdvanceV1,
} from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import type {
  CashAdvanceSettingsResponseDto,
  ModuleSettingsResponseDto,
  SaveCashAdvanceSettingsDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type CashAdvanceSettings = CashAdvanceSettingsResponseDto;

export type ModuleSettingsData = ModuleSettingsResponseDto;

export async function fetchModuleSettings(branchUnitId?: number | null): Promise<ModuleSettingsData> {
  return moduleSettingsControllerListV1(branchUnitId ? { branchUnitId } : undefined);
}

export async function saveCashAdvanceSettings(settings: CashAdvanceSettings, branchUnitId?: number | null): Promise<CashAdvanceSettings> {
  const payload: SaveCashAdvanceSettingsDto = { ...settings, ...(branchUnitId ? { branchUnitId } : {}) };
  return (await moduleSettingsControllerSaveCashAdvanceV1(payload)).cashAdvance;
}
