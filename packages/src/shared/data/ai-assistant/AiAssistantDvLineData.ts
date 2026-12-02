import { formatAssistantApvAmount } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantApvLineData";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { AiAssistantDvLine, AiAssistantDvLineDraft } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

let dvDraftKeySequence = 0;

/** Blank row for the chat's DV lines form. */
export function createAssistantDvLineDraft(): AiAssistantDvLineDraft {
  dvDraftKeySequence += 1;
  return { key: `dv-line-${dvDraftKeySequence}`, disbursementType: "", accountCode: "", accountName: "", particulars: "", amount: "" };
}

/**
 * Applies a Disbursement Type choice to a draft row with the same fields the DV Disbursement Type
 * column sets: the type name, plus the account code and title it posts to.
 */
export function applyAssistantDvDisbursementType(draft: AiAssistantDvLineDraft, option: ModuleChartAccount | null): AiAssistantDvLineDraft {
  if (!option) return { ...draft, disbursementType: "", disbursementTypeId: undefined, accountCode: "", accountName: "" };

  return {
    ...draft,
    disbursementType: option.accountName,
    disbursementTypeId: option.maintenanceTypeId,
    accountCode: option.accountNumber,
    accountName: option.accountTitle || option.description || option.accountName,
  };
}

export function formatAssistantDvLines(lines: readonly AiAssistantDvLine[]) {
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  const rows = lines.map(
    (line, index) => `${index + 1}. ${line.disbursementType} — ${line.particulars} — ${formatAssistantApvAmount(line.amount)}`,
  );

  return [...rows, `Total gross amount: ${formatAssistantApvAmount(total)}`].join("\n");
}
