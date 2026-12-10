import { CashAdvanceLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { SaveCashAdvanceSettingsDtoOverLimitSubmission } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CashAdvanceOverLimitSubmission,
  CashAdvanceSettings,
  CashAdvanceSettingsTab,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettingsTypes";

export const CashAdvanceSettingsHref = `${CashAdvanceLink}/settings`;

/** One permission grants viewing, editing and saving Cash Advance settings; independent of CA:* and MS:*. */
export const CashAdvanceSettingsPermissionCode = "CA_SETTINGS";

export const CashAdvanceSettingsTabs: readonly CashAdvanceSettingsTab[] = [
  "Cash Advance Type",
  "Limits",
  "Controls",
  "Liquidation",
  "Settlement",
  "Approval & Notifications",
];

export const CashAdvanceOverLimitSubmissionOptions: readonly { value: CashAdvanceOverLimitSubmission; label: string; description: string }[] = [
  {
    value: SaveCashAdvanceSettingsDtoOverLimitSubmission.BLOCK,
    label: "Do not allow submission above limit",
    description: "Submission is blocked when the request exceeds the employee or the Cash Advance Type available balance. Drafts can still be saved.",
  },
  {
    value: SaveCashAdvanceSettingsDtoOverLimitSubmission.ALLOW_WITH_WARNING,
    label: "Allow submission with warning",
    description:
      "The submitter confirms a warning showing each exceeded limit. The request is flagged and the approver must acknowledge it. Requires an active Cash Advance approval workflow.",
  },
];

export const CashAdvanceRequestPolicyOptions: readonly [CashAdvanceSettings["requestPolicy"], string][] = [
  ["BLOCK_ANY", "Block if any released Cash Advance remains unliquidated"],
  ["BLOCK_OVERDUE", "Block only if an existing Cash Advance is overdue"],
  ["SPECIAL_APPROVAL", "Allow subject to existing Cash Advance approval"],
  ["WITHIN_LIMIT", "Allow multiple advances within the remaining limit"],
];

/** Labels used when listing the settings a branch overrides. */
export const CashAdvanceSettingLabels: Partial<Record<keyof CashAdvanceSettings, string>> = {
  defaultLimit: "Company Default Employee Limit",
  overLimitSubmission: "Allow Cash Advance Submission Above Limit",
  requestPolicy: "New Cash Advance Request Policy",
  autoCloseEnabled: "Auto Close Cash Advance",
  journalVoucherReleaseMode: "Journal Voucher release handling",
  dueOffset: "Date Needed offset",
  dueOffsetUnit: "Date Needed offset unit",
  defaultDueDateBasis: "Default Due Date Basis",
  defaultLiquidationHours: "Default Liquidation Hours",
  defaultLiquidationDueDays: "Default Liquidation Days",
  allowLiquidationTermOverride: "Liquidation term override",
  useBusinessHours: "Business hours",
  allowPartialReturns: "Partial cash returns",
  allowExcessReimbursement: "Excess reimbursement",
  allowMultipleLiquidationJvs: "Multiple liquidation JVs",
  allowMultipleRefundDestinations: "Partial returns across receipt modules",
  allowedRefundDocumentTypes: "Allowed receipt modules",
  autoSalaryDeduction: "Automatic salary deduction",
  approvalAmountEnabled: "Cash Advance Amount Approval",
  reminderEnabled: "Liquidation reminder",
  reminderDaysBefore: "Reminder days",
  overdueAlertsEnabled: "Overdue alerts",
};

export const CashAdvanceSettingsFieldClassName =
  "w-full min-w-0 rounded-md border border-darknavy/25 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none";
export const CashAdvanceSettingsCardClassName = "min-w-0 rounded-lg border border-darknavy/15 bg-white p-3 sm:p-5";
