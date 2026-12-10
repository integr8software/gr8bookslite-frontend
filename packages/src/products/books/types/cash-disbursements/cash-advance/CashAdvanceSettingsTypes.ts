import type {
  CashAdvanceSettingsLayersResponseDto,
  CashAdvanceSettingsResponseDto,
  SaveCashAdvanceSettingsDtoOverLimitSubmission,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

/** Effective Cash Advance settings, as enforced by the backend for a company or branch. */
export type CashAdvanceSettings = CashAdvanceSettingsResponseDto & {
  defaultDueDateBasis: "CASH_RELEASE" | "ACTUAL_ARRIVAL" | "ACTIVITY_COMPLETION";
  requestPolicy: "BLOCK_ANY" | "BLOCK_OVERDUE" | "SPECIAL_APPROVAL" | "WITHIN_LIMIT";
  journalVoucherReleaseMode: "COMBINED" | "SEPARATE";
  overLimitSubmission: CashAdvanceOverLimitSubmission;
  // Elapsed hours to liquidate when the Cash Advance Type has no Liquidation Term.
  defaultLiquidationHours: number;
};

/** "Allow Cash Advance Submission Above Limit" policy. */
export type CashAdvanceOverLimitSubmission = SaveCashAdvanceSettingsDtoOverLimitSubmission;

export type CashAdvanceSettingSource = "SYSTEM" | "COMPANY" | "BRANCH";

/** Settings screen data: effective values, system defaults, inherited company values and per-key sources. */
export type CashAdvanceSettingsLayers = Omit<CashAdvanceSettingsLayersResponseDto, "effective" | "defaults" | "company" | "sources"> & {
  effective: CashAdvanceSettings;
  defaults: CashAdvanceSettings;
  company: CashAdvanceSettings;
  sources: { key: keyof CashAdvanceSettings; source: CashAdvanceSettingSource }[];
};

export type CashAdvanceSettingsTab = "Cash Advance Type" | "Limits" | "Controls" | "Liquidation" | "Settlement" | "Approval & Notifications";
