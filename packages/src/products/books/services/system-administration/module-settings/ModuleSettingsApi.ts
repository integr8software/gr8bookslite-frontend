import {
  moduleSettingsControllerListV1,
  moduleSettingsControllerSaveCashAdvanceV1,
} from "@gr8books/frontend/shared/generated/api/module-settings/module-settings";
import {
  cashAdvanceTypeControllerCreateV1,
  cashAdvanceTypeControllerListV1,
  cashAdvanceTypeControllerSetStatusV1,
  cashAdvanceTypeControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/cash-advance-type/cash-advance-type";
import type {
  CashAdvanceTypeResponseDto,
  CashAdvanceSettingsResponseDto,
  ModuleSettingsResponseDto,
  SaveCashAdvanceSettingsDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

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
};

export type CashAdvanceType = CashAdvanceTypeResponseDto;

export async function fetchCashAdvanceTypes(): Promise<CashAdvanceType[]> {
  return (await cashAdvanceTypeControllerListV1()).records;
}

export async function saveCashAdvanceType(
  value: Pick<CashAdvanceType, "name" | "description" | "liquidationTermId" | "limit">,
  id?: string,
): Promise<CashAdvanceType> {
  const payload = { ...value, description: value.description ?? undefined };
  return (id ? await cashAdvanceTypeControllerUpdateV1(id, payload) : await cashAdvanceTypeControllerCreateV1(payload)).record;
}

export async function setCashAdvanceTypeStatus(id: string, status: CashAdvanceType["status"]): Promise<CashAdvanceType> {
  return (await cashAdvanceTypeControllerSetStatusV1(id, { status })).record;
}

export type EmployeeCashAdvanceLimit = { id: string; code: string; name: string; limit: number | null };

export async function fetchEmployeeCashAdvanceLimits(): Promise<EmployeeCashAdvanceLimit[]> {
  return (
    await ApiClient.get<{ records: EmployeeCashAdvanceLimit[] }>("/system-administration/module-settings/cash-advance/employee-limits")
  ).data.records;
}

export async function saveEmployeeCashAdvanceLimit(id: string, limit: number | null): Promise<EmployeeCashAdvanceLimit> {
  return (
    await ApiClient.put<{ record: EmployeeCashAdvanceLimit }>(`/system-administration/module-settings/cash-advance/employee-limits/${id}`, {
      limit,
    })
  ).data.record;
}

export type ModuleSettingsData = Omit<ModuleSettingsResponseDto, "cashAdvance"> & { cashAdvance: CashAdvanceSettings };

export async function fetchModuleSettings(branchUnitId?: number | null): Promise<ModuleSettingsData> {
  const result = (await moduleSettingsControllerListV1(branchUnitId ? { branchUnitId } : undefined)) as ModuleSettingsData;
  return {
    ...result,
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
    },
  };
}

export async function saveCashAdvanceSettings(settings: CashAdvanceSettings, branchUnitId?: number | null): Promise<CashAdvanceSettings> {
  const payload: SaveCashAdvanceSettingsDto = { ...settings, ...(branchUnitId ? { branchUnitId } : {}) };
  return (await moduleSettingsControllerSaveCashAdvanceV1(payload)).cashAdvance as CashAdvanceSettings;
}
