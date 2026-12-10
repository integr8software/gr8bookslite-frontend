import { createBlankDisbursementLineEntry, syncTaxDetailsAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import type { DisbursementLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { AiAssistantDvLine } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

type AssistantDvLineDefaults = {
  partyCode?: string;
  partyName?: string;
  responsibilityCenter?: string;
  responsibilityCenterId?: string;
};

/**
 * Builds DV detail rows from the chat's lines. Each row gets the fields the DV detail table sets when
 * a Disbursement Type and Gross Amount are entered: type, account, particulars, debit and tax details.
 */
export function createDisbursementVoucherAssistantExpenseLines(
  lines: readonly AiAssistantDvLine[],
  defaults: AssistantDvLineDefaults = {},
): DisbursementLineEntry[] {
  return lines
    .filter((line) => line.disbursementType.trim() && Number.isFinite(line.amount) && line.amount > 0)
    .map((line) => {
      const responsibilityCenter = defaults.responsibilityCenter ?? "";
      const entry = createBlankDisbursementLineEntry({
        accountCode: line.accountCode,
        accountName: line.accountName,
        disbursementType: line.disbursementType,
        particulars: line.particulars,
        partyCode: defaults.partyCode ?? "",
        partyName: defaults.partyName ?? "",
        responsibilityCenter,
        responsibilityCenterId: defaults.responsibilityCenterId || undefined,
      });
      const taxDetails = syncTaxDetailsAmount({ ...entry.taxDetails, responsibilityCenter }, line.amount, entry.taxRate);

      return { ...entry, credit: 0, debit: taxDetails.grossAmount, taxDetails };
    });
}

/** AI assistant prefill for a new DisbursementVoucher: sets the amount when the chat did not pick a source document to copy. */
export function applyDisbursementVoucherTransactionPrefill<T extends { amount?: string }>(
  values: T,
  prefill: { sourceReferenceNo?: string },
  { amount }: { amount?: string },
): T {
  return amount && !prefill.sourceReferenceNo ? ({ ...values, amount } as T) : values;
}
