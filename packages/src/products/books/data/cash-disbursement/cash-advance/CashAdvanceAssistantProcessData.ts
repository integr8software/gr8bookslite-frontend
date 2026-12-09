import { CashAdvanceAddLink, CashAdvanceLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceRequestPolicyOptions } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceSettingsConstants";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";
import type { AiAssistantSuggestedChoice } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

/** "cash advance process", "how does cash advance work", "CA steps". */
export function parseCashAdvanceProcessIntent(message: string) {
  const normalized = message.toLowerCase();
  return /\b(cash\s+advance|ca)\b/.test(normalized) && /\b(process|work|works|steps?|flow|lifecycle)\b/.test(normalized) && !/\bsettings?\b/.test(normalized);
}

const DueDateBasisLabels: Record<CashAdvanceSettings["defaultDueDateBasis"], string> = {
  CASH_RELEASE: "the first fund release posts",
  ACTUAL_ARRIVAL: "the recorded actual arrival",
  ACTIVITY_COMPLETION: "the recorded activity completion",
};

/**
 * The Cash Advance process from request to close, tailored to the effective Cash Advance Settings of the
 * active branch. Every rule here is enforced by the backend; the guide only explains it. `permissions`
 * hides next steps the user cannot take.
 */
export function describeCashAdvanceProcess(
  settings: CashAdvanceSettings,
  permissions: { canCreateCashAdvance: boolean; canSettle: boolean },
): { message: string; choices: AiAssistantSuggestedChoice[] } {
  const policy = CashAdvanceRequestPolicyOptions.find(([value]) => value === settings.requestPolicy)?.[1] ?? settings.requestPolicy;
  const limit = settings.defaultLimit == null ? "the employee's own limit" : `the employee's own limit, else ${formatAmount(Number(settings.defaultLimit))}`;
  const receipts = settings.allowedRefundDocumentTypes.join(", ") || "no receipt module (set one in Cash Advance Settings)";
  const steps = [
    `1. Request: choose an employee and a Cash Advance Type. New requests follow "${policy}". The amount is checked against ${limit} and the type limit; ${settings.overLimitSubmission === "BLOCK" ? "an over-limit request cannot be submitted" : "an over-limit request can be submitted with a warning that the approver must acknowledge"}. Date Needed is at most ${settings.dueOffset} ${settings.dueOffsetUnit === "DAYS" ? "day(s)" : "hour(s)"} after the document date.`,
    `2. Approval: the Cash Advance approval rule applies${settings.approvalAmountEnabled ? ", and approvers may approve a lower amount than requested" : ""}.`,
    `3. Release: release the cash through a Cash Voucher or Disbursement Voucher copying the Cash Advance.`,
    `4. Liquidation: the due date counts from ${DueDateBasisLabels[settings.defaultDueDateBasis] ?? settings.defaultDueDateBasis} unless the Cash Advance Type sets its own basis, using the type's term or ${settings.defaultLiquidationHours} elapsed hours${settings.allowLiquidationTermOverride ? " (the term can be overridden on the request)" : ""}. Liquidate with a Journal Voucher copying ${settings.journalVoucherReleaseMode === "SEPARATE" ? "one release at a time" : "all posted releases together"}${settings.allowMultipleLiquidationJvs ? "; several liquidation JVs are allowed" : "; only one liquidation JV is allowed"}.`,
    `5. Settlement: return unspent cash with ${receipts}${settings.allowPartialReturns ? "" : " (the full balance in one receipt)"}${settings.allowExcessReimbursement ? "; reimburse excess expenses with a CV or DV copying the liquidation JV" : "; excess expense reimbursement is not allowed"}.`,
    `6. Close: ${settings.autoCloseEnabled ? "the Cash Advance closes by itself once fully reconciled" : "close the reconciled Cash Advance manually from its page"}.`,
    `Reminders: ${settings.reminderEnabled ? `the requester is reminded ${settings.reminderDaysBefore} day(s) before the due date` : "liquidation reminders are off"}; ${settings.overdueAlertsEnabled ? "approvers are alerted when a Cash Advance is overdue" : "overdue alerts are off"}.`,
  ];
  const choices: AiAssistantSuggestedChoice[] = [
    ...(permissions.canCreateCashAdvance ? [{ label: "New Cash Advance", value: "open_ca_add", href: CashAdvanceAddLink }] : []),
    { label: "Open Cash Advance List", value: "open_ca_list", href: CashAdvanceLink },
    ...(permissions.canSettle
      ? [{ label: "Settle a Cash Advance", value: "prepare_cash_advance_settlement", document: "cash_advance_settlement" as const }]
      : []),
  ];
  return { message: `Cash Advance Process for this branch, based on its Cash Advance Settings:\n\n${steps.join("\n")}`, choices };
}
