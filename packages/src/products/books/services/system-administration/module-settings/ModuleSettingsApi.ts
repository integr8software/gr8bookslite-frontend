import {
  moduleSettingsControllerListV1,
  moduleSettingsControllerSaveCashAdvanceV1,
} from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import type {
  CashAdvanceSettingsResponseDto,
  ModuleSettingsResponseDto,
  SaveCashAdvanceSettingsDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";

export type CashAdvanceSettings = CashAdvanceSettingsResponseDto & {
  approvalAmountEnabled: boolean;
  journalVoucherReleaseMode: "COMBINED" | "SEPARATE";
};

export type ModuleSettingsData = Omit<ModuleSettingsResponseDto, "cashAdvance"> & { cashAdvance: CashAdvanceSettings };

export async function fetchModuleSettings(branchUnitId?: number | null): Promise<ModuleSettingsData> {
  const result = await moduleSettingsControllerListV1(branchUnitId ? { branchUnitId } : undefined) as ModuleSettingsData;
  return { ...result, cashAdvance: {
    ...result.cashAdvance,
    approvalAmountEnabled: result.cashAdvance.approvalAmountEnabled ?? false,
    autoCloseEnabled: result.cashAdvance.autoCloseEnabled ?? true,
    journalVoucherReleaseMode: result.cashAdvance.journalVoucherReleaseMode ?? "COMBINED",
    allowedRefundDocumentTypes: result.cashAdvance.allowedRefundDocumentTypes ?? CashAdvanceRefundDocumentOptions.map((option) => option.value),
  } };
}

export async function saveCashAdvanceSettings(settings: CashAdvanceSettings, branchUnitId?: number | null): Promise<CashAdvanceSettings> {
  const payload: SaveCashAdvanceSettingsDto = { ...settings, ...(branchUnitId ? { branchUnitId } : {}) };
  return (await moduleSettingsControllerSaveCashAdvanceV1(payload)).cashAdvance as CashAdvanceSettings;
}
