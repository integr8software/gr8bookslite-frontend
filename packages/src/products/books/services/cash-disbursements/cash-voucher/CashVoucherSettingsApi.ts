import {
  cashVoucherSettingsControllerGetSettingsV1,
  cashVoucherSettingsControllerSaveSettingsV1,
} from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import type { CashVoucherSettings } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherSettingsTypes";

export const CashVoucherSettingsQueryKeys = {
  settings: (companyId?: number | null) => ["cash-voucher", "settings", companyId] as const,
};

export async function fetchCashVoucherSettings(): Promise<CashVoucherSettings> {
  return cashVoucherSettingsControllerGetSettingsV1();
}

export async function saveCashVoucherSettings(defaultCashAccountId: string | null): Promise<CashVoucherSettings & { message: string }> {
  return cashVoucherSettingsControllerSaveSettingsV1({ defaultCashAccountId });
}
