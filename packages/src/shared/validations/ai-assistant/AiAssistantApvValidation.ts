import { z } from "zod";
import type {
  AiAssistantApvLine,
  AiAssistantApvLineDraft,
  AiAssistantPurchaseJournalPayableAccount,
} from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

const AssistantGrossAmountSchema = z
  .string()
  .transform((value) => value.replace(/php|pesos?/gi, "").replace(/[₱,$\s]/g, ""))
  .pipe(z.string().min(1))
  .transform(Number)
  .pipe(z.number().positive());

/** Gross amount typed in the chat (e.g. "₱1,250.50" or "PHP 300"), rounded to centavos; null when not a positive number. */
export function parseAssistantGrossAmount(value: string): number | null {
  const result = AssistantGrossAmountSchema.safeParse(value);
  return result.success ? Math.round(result.data * 100) / 100 : null;
}

function isBlankDraft(draft: AiAssistantApvLineDraft) {
  return !draft.accountCode.trim() && !draft.accountName.trim() && !draft.particulars.trim() && !draft.amount.trim();
}

/**
 * Validates the chat's APV lines form. Fully blank rows are skipped; every other row needs an
 * Account / Allocation, Particulars and a Gross Amount above zero. Returns the first problem as `error`.
 */
export function validateAssistantApvLineDrafts(drafts: readonly AiAssistantApvLineDraft[]): { lines: AiAssistantApvLine[]; error: string } {
  const lines: AiAssistantApvLine[] = [];

  for (const [index, draft] of drafts.entries()) {
    if (isBlankDraft(draft)) continue;
    const lineLabel = `Line ${index + 1}`;
    if (!draft.accountCode.trim() && !draft.accountName.trim()) return { lines: [], error: `${lineLabel}: choose the Account / Allocation.` };
    if (!draft.particulars.trim()) return { lines: [], error: `${lineLabel}: enter the Particulars.` };
    const amount = parseAssistantGrossAmount(draft.amount);
    if (amount === null) return { lines: [], error: `${lineLabel}: enter a Gross Amount greater than zero.` };
    lines.push({
      accountId: draft.accountId || undefined,
      accountCode: draft.accountCode.trim(),
      accountName: draft.accountName.trim(),
      particulars: draft.particulars.trim(),
      amount,
    });
  }

  return lines.length ? { lines, error: "" } : { lines: [], error: "Add at least one expense line." };
}

/** Validates the whole chat APV form: the Party Name is required, then the expense lines. */
export function validateAssistantApvForm({ partyCode, drafts }: { partyCode: string; drafts: readonly AiAssistantApvLineDraft[] }) {
  if (!partyCode.trim()) return { lines: [] as AiAssistantApvLine[], error: "Choose the Party Name." };
  return validateAssistantApvLineDrafts(drafts);
}

/**
 * Validates the chat's Purchase Journal form: the Vendor and the payable (credit) account are required,
 * then the debit lines as on the APV. The payable account can't also be a debit line's account.
 */
export function validateAssistantPjForm({
  vendorCode,
  payableAccount,
  drafts,
}: {
  vendorCode: string;
  payableAccount: AiAssistantPurchaseJournalPayableAccount | null;
  drafts: readonly AiAssistantApvLineDraft[];
}) {
  if (!vendorCode.trim()) return { lines: [] as AiAssistantApvLine[], error: "Choose the Vendor." };
  const result = validateAssistantApvLineDrafts(drafts);
  if (result.error) return result;
  if (!payableAccount?.accountCode.trim()) return { lines: [] as AiAssistantApvLine[], error: "Choose the payable account (credit)." };
  const payableCode = payableAccount.accountCode.trim();
  const clashIndex = result.lines.findIndex((line) => line.accountCode === payableCode);
  if (clashIndex >= 0) {
    return {
      lines: [] as AiAssistantApvLine[],
      error: `Line ${clashIndex + 1} uses the payable account. Choose an expense account for the line, or another payable account.`,
    };
  }
  return result;
}
