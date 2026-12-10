import {
  moduleSettingsControllerGetCashAdvanceV1,
  moduleSettingsControllerResetCashAdvanceBranchV1,
  moduleSettingsControllerSaveCashAdvanceV1,
} from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import type { SaveCashAdvanceSettingsDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CashAdvanceSettings,
  CashAdvanceSettingsLayers,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettingsTypes";

/** Settings screen read: requires Cash Advance Settings permission (`CA_SETTINGS:update`). */
export async function fetchCashAdvanceSettingsLayers(branchUnitId?: number | null): Promise<CashAdvanceSettingsLayers> {
  return (await moduleSettingsControllerGetCashAdvanceV1(branchUnitId ? { branchUnitId } : undefined)) as CashAdvanceSettingsLayers;
}

/** Saves the company default, or a branch override when `branchUnitId` is set. The backend keeps omitted fields. */
export async function saveCashAdvanceSettings(settings: CashAdvanceSettings, branchUnitId?: number | null): Promise<CashAdvanceSettingsLayers> {
  const payload: SaveCashAdvanceSettingsDto = { ...settings, ...(branchUnitId ? { branchUnitId } : {}) };
  return (await moduleSettingsControllerSaveCashAdvanceV1(payload)).layers as CashAdvanceSettingsLayers;
}

/** Removes the branch override so the branch inherits every company value. */
export async function resetCashAdvanceBranchSettings(branchUnitId: number): Promise<CashAdvanceSettingsLayers> {
  return (await moduleSettingsControllerResetCashAdvanceBranchV1(String(branchUnitId))).layers as CashAdvanceSettingsLayers;
}
