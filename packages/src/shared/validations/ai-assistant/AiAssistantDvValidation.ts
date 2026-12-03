import { parseAssistantGrossAmount } from "@gr8books/frontend/shared/validations/ai-assistant/AiAssistantApvValidation";
import type { AiAssistantDvLine, AiAssistantDvLineDraft } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

function isBlankDraft(draft: AiAssistantDvLineDraft) {
  return !draft.disbursementType.trim() && !draft.particulars.trim() && !draft.amount.trim();
}

/**
 * Validates the chat's DV lines form. Fully blank rows are skipped; every other row needs a
 * Disbursement Type, Particulars and a Gross Amount above zero. Returns the first problem as `error`.
 */
export function validateAssistantDvLineDrafts(drafts: readonly AiAssistantDvLineDraft[]): { lines: AiAssistantDvLine[]; error: string } {
  const lines: AiAssistantDvLine[] = [];

  for (const [index, draft] of drafts.entries()) {
    if (isBlankDraft(draft)) continue;
    const lineLabel = `Line ${index + 1}`;
    if (!draft.disbursementType.trim()) return { lines: [], error: `${lineLabel}: choose the Disbursement Type.` };
    if (!draft.particulars.trim()) return { lines: [], error: `${lineLabel}: enter the Particulars.` };
    const amount = parseAssistantGrossAmount(draft.amount);
    if (amount === null) return { lines: [], error: `${lineLabel}: enter a Gross Amount greater than zero.` };
    lines.push({
      disbursementType: draft.disbursementType.trim(),
      disbursementTypeId: draft.disbursementTypeId || undefined,
      accountCode: draft.accountCode.trim(),
      accountName: draft.accountName.trim(),
      particulars: draft.particulars.trim(),
      amount,
    });
  }

  return lines.length ? { lines, error: "" } : { lines: [], error: "Add at least one detail line." };
}
