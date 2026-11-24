import {
  moduleSettingsControllerListV1,
  moduleSettingsControllerSaveSalesInvoiceV1,
} from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import type { ModuleSettingsResponseDto, SalesInvoiceSettingsResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";

export type SalesInvoiceSettings = SalesInvoiceSettingsResponseDto;

export const DefaultSalesInvoiceSettings: SalesInvoiceSettings = {
  allowTermsOverride: false,
  vatRegistered: true,
  pricesVatInclusive: false,
  allowManualDiscounts: false,
  maxLineDiscountPercent: 0,
};

export type PurchaseRequestSettings = { allowRequestorOverride: boolean };

export type ModuleSettingsData = Omit<ModuleSettingsResponseDto, "cashAdvance"> & {
  cashAdvance: CashAdvanceSettings;
  purchaseRequest: PurchaseRequestSettings;
};

/**
 * Subscribed modules, branches and each module's effective settings for runtime use by
 * transaction forms. The backend resolves Cash Advance defaults and branch inheritance, so
 * those values are used as returned. Sales Invoice and Purchase Request fall back to their
 * defaults while a backend without those contributors is deployed.
 */
export async function fetchModuleSettings(branchUnitId?: number | null): Promise<ModuleSettingsData> {
  const result = (await moduleSettingsControllerListV1(branchUnitId ? { branchUnitId } : undefined)) as Omit<
    ModuleSettingsData,
    "purchaseRequest" | "salesInvoice"
  > & {
    salesInvoice?: Partial<SalesInvoiceSettings>;
    purchaseRequest?: Partial<PurchaseRequestSettings>;
  };
  return {
    ...result,
    salesInvoice: { ...DefaultSalesInvoiceSettings, ...result.salesInvoice },
    purchaseRequest: { allowRequestorOverride: result.purchaseRequest?.allowRequestorOverride ?? false },
  };
}

export async function saveSalesInvoiceSettings(settings: SalesInvoiceSettings, branchUnitId?: number | null): Promise<SalesInvoiceSettings> {
  return (await moduleSettingsControllerSaveSalesInvoiceV1({ ...settings, ...(branchUnitId ? { branchUnitId } : {}) })).salesInvoice;
}

// Not in the generated client yet (Orval regeneration is blocked); keep the path in sync with the backend.
export async function savePurchaseRequestSettings(
  settings: PurchaseRequestSettings,
  branchUnitId?: number | null,
): Promise<PurchaseRequestSettings> {
  const { data } = await ApiClient.put<{ purchaseRequest: PurchaseRequestSettings }>("/system-administration/module-settings/purchase-request", {
    allowRequestorOverride: settings.allowRequestorOverride,
    ...(branchUnitId ? { branchUnitId } : {}),
  });
  return data.purchaseRequest;
}
