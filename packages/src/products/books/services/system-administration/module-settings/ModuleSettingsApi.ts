import { moduleSettingsControllerListV1 } from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import type { ModuleSettingsResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";

export type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";

export type ModuleSettingsData = Omit<ModuleSettingsResponseDto, "cashAdvance"> & { cashAdvance: CashAdvanceSettings };

/**
 * Subscribed modules, branches and each module's effective settings for runtime use by
 * transaction forms. The backend resolves defaults and branch inheritance, so values are
 * used as returned.
 */
export async function fetchModuleSettings(branchUnitId?: number | null): Promise<ModuleSettingsData> {
  return (await moduleSettingsControllerListV1(branchUnitId ? { branchUnitId } : undefined)) as ModuleSettingsData;
}
