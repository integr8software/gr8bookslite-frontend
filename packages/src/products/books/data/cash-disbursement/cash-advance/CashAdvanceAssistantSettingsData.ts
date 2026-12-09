import {
  CashAdvanceOverLimitSubmissionOptions,
  CashAdvanceRequestPolicyOptions,
  CashAdvanceSettingsHref,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceSettingsConstants";
import type {
  CashAdvanceSettings,
  CashAdvanceSettingSource,
  CashAdvanceSettingsLayers,
  CashAdvanceSettingsTab,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";
import type { AiAssistantSuggestedChoice } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

/** Settings tabs the assistant explains (Cash Advance Type is maintenance, not policy). */
export type CashAdvanceAssistantSettingsTopic = Exclude<CashAdvanceSettingsTab, "Cash Advance Type">;

const Topics: readonly CashAdvanceAssistantSettingsTopic[] = ["Limits", "Controls", "Liquidation", "Settlement", "Approval & Notifications"];
const TopicPatterns: readonly [CashAdvanceAssistantSettingsTopic, RegExp][] = [
  ["Limits", /\blimits?\b/],
  ["Controls", /\b(controls?|request\s+policy|auto[\s-]?close|date\s+needed|release\s+mode)\b/],
  ["Liquidation", /\b(liquidation|due\s+date|business\s+hours?)\b/],
  ["Settlement", /\b(settlement|refund|return|reimburse\w*|salary)\b/],
  ["Approval & Notifications", /\b(approval|notifications?|reminders?|overdue|alerts?)\b/],
];

/**
 * A question about Cash Advance Settings, e.g. "cash advance settings", "CA liquidation settings",
 * "what is our cash advance limit setting". Returns the tab it asks about, or null for all tabs.
 * Only text intents reach this: the settings explainer is never offered as a menu choice.
 */
export function parseCashAdvanceSettingsIntent(message: string): { topic: CashAdvanceAssistantSettingsTopic | null } | null {
  const normalized = message.toLowerCase();
  if (!/\b(cash\s+advance|ca)\b/.test(normalized) || !/\b(settings?|policy|policies|configuration|configured)\b/.test(normalized)) return null;
  return { topic: TopicPatterns.find(([, pattern]) => pattern.test(normalized))?.[0] ?? null };
}

const SourceLabels: Record<CashAdvanceSettingSource, string> = { SYSTEM: "system default", COMPANY: "company setting", BRANCH: "branch override" };
const DueDateBasisLabels: Record<CashAdvanceSettings["defaultDueDateBasis"], string> = {
  CASH_RELEASE: "the first fund release",
  ACTUAL_ARRIVAL: "the actual arrival",
  ACTIVITY_COMPLETION: "activity completion",
};
const onOff = (value: boolean) => (value ? "On" : "Off");
const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;

function describeTopic(topic: CashAdvanceAssistantSettingsTopic, settings: CashAdvanceSettings): string[] {
  switch (topic) {
    case "Limits":
      return [
        `Company Default Employee Limit: ${settings.defaultLimit == null ? "not set (employees without their own limit have no employee limit)" : formatAmount(Number(settings.defaultLimit))}.`,
        `Above-limit submission: ${CashAdvanceOverLimitSubmissionOptions.find((option) => option.value === settings.overLimitSubmission)?.label ?? settings.overLimitSubmission}.`,
      ];
    case "Controls":
      return [
        `New request policy: ${CashAdvanceRequestPolicyOptions.find(([value]) => value === settings.requestPolicy)?.[1] ?? settings.requestPolicy}.`,
        `Auto Close: ${onOff(settings.autoCloseEnabled)}${settings.autoCloseEnabled ? " (a reconciled Cash Advance closes by itself)" : " (close reconciled Cash Advances manually)"}.`,
        `Journal Voucher release handling: ${settings.journalVoucherReleaseMode === "SEPARATE" ? "one release per JV" : "all releases of a Cash Advance in one JV"}.`,
        `Date Needed: up to ${plural(settings.dueOffset, settings.dueOffsetUnit === "DAYS" ? "day" : "hour")} after the document date.`,
      ];
    case "Liquidation":
      return [
        `Default due date basis: ${DueDateBasisLabels[settings.defaultDueDateBasis] ?? settings.defaultDueDateBasis} (a Cash Advance Type's own basis wins).`,
        `Default liquidation term: ${plural(settings.defaultLiquidationHours, "hour")}, used when the Cash Advance Type has no term.`,
        `Liquidation term override: ${settings.allowLiquidationTermOverride ? "allowed" : "not allowed"}.`,
        `Business hours: ${onOff(settings.useBusinessHours)}. Not active yet; due dates count elapsed hours until a company Business Hours setting exists.`,
      ];
    case "Settlement":
      return [
        `Receipts for cash returns: ${settings.allowedRefundDocumentTypes.join(", ") || "none"}${settings.allowMultipleRefundDestinations ? ", and one Cash Advance may be returned across several receipt modules" : ", one receipt module per Cash Advance"}.`,
        `Partial cash returns: ${settings.allowPartialReturns ? "allowed" : "not allowed (one receipt must return the full balance)"}.`,
        `Excess expense reimbursement: ${settings.allowExcessReimbursement ? "allowed" : "not allowed (no reimbursement CV or DV)"}.`,
        `Multiple liquidation Journal Vouchers: ${settings.allowMultipleLiquidationJvs ? "allowed" : "one per Cash Advance"}.`,
        `Automatic salary deduction: ${onOff(settings.autoSalaryDeduction)}. Not active yet; it takes effect once Payroll is available.`,
      ];
    case "Approval & Notifications":
      return [
        `Cash Advance Amount Approval: ${onOff(settings.approvalAmountEnabled)}${settings.approvalAmountEnabled ? " (approvers may approve a lower amount)" : ""}.`,
        `Liquidation reminder: ${settings.reminderEnabled ? `On, ${plural(settings.reminderDaysBefore, "day")} before the due date, to the requester` : "Off"}.`,
        `Overdue alerts to approvers: ${onOff(settings.overdueAlertsEnabled)}.`,
      ];
  }
}

const TopicKeys: Record<CashAdvanceAssistantSettingsTopic, (keyof CashAdvanceSettings)[]> = {
  Limits: ["defaultLimit", "overLimitSubmission"],
  Controls: ["requestPolicy", "autoCloseEnabled", "journalVoucherReleaseMode", "dueOffset", "dueOffsetUnit"],
  Liquidation: ["defaultDueDateBasis", "defaultLiquidationHours", "allowLiquidationTermOverride", "useBusinessHours"],
  Settlement: ["allowedRefundDocumentTypes", "allowMultipleRefundDestinations", "allowPartialReturns", "allowExcessReimbursement", "allowMultipleLiquidationJvs", "autoSalaryDeduction"],
  "Approval & Notifications": ["approvalAmountEnabled", "reminderEnabled", "reminderDaysBefore", "overdueAlertsEnabled"],
};

export function getCashAdvanceSettingsTabHref(tab: CashAdvanceSettingsTab, branchUnitId: number | null) {
  const query = new URLSearchParams({ tab });
  if (branchUnitId) query.set("branchUnitId", String(branchUnitId));
  return `${CashAdvanceSettingsHref}?${query.toString()}`;
}

/**
 * Plain-words summary of the effective Cash Advance Settings for one scope, from the settings screen's own
 * layers (so values and their source match what the screen and the backend use). Read-only: changes are
 * made on the settings screen the choices open.
 */
export function describeCashAdvanceSettings(
  layers: CashAdvanceSettingsLayers,
  topic: CashAdvanceAssistantSettingsTopic | null,
  scopeLabel: string,
): { message: string; choices: AiAssistantSuggestedChoice[] } {
  const sources = new Map(layers.sources.map((entry) => [entry.key, entry.source]));
  const topics = topic ? [topic] : Topics;
  const sections = topics.map((item) => {
    const overridden = TopicKeys[item].filter((key) => sources.get(key) && sources.get(key) !== "SYSTEM");
    const sourceNote = overridden.length
      ? ` Changed from the system default: ${[...new Set(overridden.map((key) => SourceLabels[sources.get(key)!]))].join(" and ")}.`
      : " All system defaults.";
    return `${item}:${sourceNote}\n${describeTopic(item, layers.effective).map((line) => `- ${line}`).join("\n")}`;
  });
  return {
    message: `Cash Advance Settings for ${scopeLabel}:\n\n${sections.join("\n\n")}\n\nOpen a tab to change these settings.`,
    choices: topics.map((item) => ({ label: `Open ${item} Settings`, value: `open_ca_settings_${item}`, href: getCashAdvanceSettingsTabHref(item, layers.branchUnitId ?? null) })),
  };
}
