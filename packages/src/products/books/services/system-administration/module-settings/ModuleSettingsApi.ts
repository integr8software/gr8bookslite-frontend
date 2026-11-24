import {
  moduleSettingsControllerListV1,
  moduleSettingsControllerSaveCashAdvanceV1,
  moduleSettingsControllerSaveSalesInvoiceV1,
} from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import type {
  CashAdvanceSettingsResponseDto,
  ModuleSettingsResponseDto,
  SalesInvoiceSettingsResponseDto,
  SaveCashAdvanceSettingsDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export type SalesInvoiceSettings = SalesInvoiceSettingsResponseDto;

export const DefaultSalesInvoiceSettings: SalesInvoiceSettings = {
  allowTermsOverride: false,
  vatRegistered: true,
  pricesVatInclusive: false,
  allowManualDiscounts: false,
  maxLineDiscountPercent: 0,
};

export type CashAdvanceSettings = CashAdvanceSettingsResponseDto & {
  limitSource: "TYPE" | "EMPLOYEE" | null;
  defaultDueDateBasis: "CASH_RELEASE" | "ACTUAL_ARRIVAL" | "ACTIVITY_COMPLETION";
  approvalAmountEnabled: boolean;
  journalVoucherReleaseMode: "COMBINED" | "SEPARATE";
  requestPolicy: "BLOCK_ANY" | "BLOCK_OVERDUE" | "SPECIAL_APPROVAL" | "WITHIN_LIMIT";
  allowPartialReturns: boolean;
  allowExcessReimbursement: boolean;
  allowMultipleLiquidationJvs: boolean;
  autoSalaryDeduction: boolean;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
  overdueAlertsEnabled: boolean;
  useBusinessHours: boolean;
  // Elapsed hours to liquidate when the Cash Advance Type has no Liquidation Term.
  defaultLiquidationHours: number;
};

export type PurchaseRequestSettings = { allowRequestorOverride: boolean };

export type ModuleSettingsData = Omit<ModuleSettingsResponseDto, "cashAdvance"> & {
  cashAdvance: CashAdvanceSettings;
  purchaseRequest: PurchaseRequestSettings;
};

export async function fetchModuleSettings(branchUnitId?: number | null): Promise<ModuleSettingsData> {
  // purchaseRequest is optional until the generated client is regenerated.
  const result = (await moduleSettingsControllerListV1(branchUnitId ? { branchUnitId } : undefined)) as Omit<ModuleSettingsData, "purchaseRequest"> & {
    purchaseRequest?: Partial<PurchaseRequestSettings>;
  };
  return {
    ...result,
    salesInvoice: { ...DefaultSalesInvoiceSettings, ...result.salesInvoice },
    purchaseRequest: { allowRequestorOverride: result.purchaseRequest?.allowRequestorOverride ?? false },
    cashAdvance: {
      ...result.cashAdvance,
      limitSource: result.cashAdvance.limitSource ?? null,
      approvalAmountEnabled: result.cashAdvance.approvalAmountEnabled ?? false,
      autoCloseEnabled: result.cashAdvance.autoCloseEnabled ?? true,
      journalVoucherReleaseMode: result.cashAdvance.journalVoucherReleaseMode ?? "COMBINED",
      allowedRefundDocumentTypes: result.cashAdvance.allowedRefundDocumentTypes?.length
        ? result.cashAdvance.allowedRefundDocumentTypes
        : ["AR"],
      requestPolicy: result.cashAdvance.requestPolicy ?? "WITHIN_LIMIT",
      defaultDueDateBasis: result.cashAdvance.defaultDueDateBasis ?? "CASH_RELEASE",
      allowPartialReturns: result.cashAdvance.allowPartialReturns ?? true,
      allowExcessReimbursement: result.cashAdvance.allowExcessReimbursement ?? true,
      allowMultipleLiquidationJvs: result.cashAdvance.allowMultipleLiquidationJvs ?? true,
      autoSalaryDeduction: result.cashAdvance.autoSalaryDeduction ?? false,
      reminderEnabled: result.cashAdvance.reminderEnabled ?? false,
      reminderDaysBefore: result.cashAdvance.reminderDaysBefore ?? 2,
      overdueAlertsEnabled: result.cashAdvance.overdueAlertsEnabled ?? false,
      useBusinessHours: result.cashAdvance.useBusinessHours ?? false,
      defaultLiquidationHours: result.cashAdvance.defaultLiquidationHours ?? 48,
    },
  };
}

export async function saveCashAdvanceSettings(settings: CashAdvanceSettings, branchUnitId?: number | null): Promise<CashAdvanceSettings> {
  const payload: SaveCashAdvanceSettingsDto = { ...settings, ...(branchUnitId ? { branchUnitId } : {}) };
  return (await moduleSettingsControllerSaveCashAdvanceV1(payload)).cashAdvance as CashAdvanceSettings;
}

export async function saveSalesInvoiceSettings(settings: SalesInvoiceSettings, branchUnitId?: number | null): Promise<SalesInvoiceSettings> {
  return (await moduleSettingsControllerSaveSalesInvoiceV1({ ...settings, ...(branchUnitId ? { branchUnitId } : {}) })).salesInvoice;
}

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
