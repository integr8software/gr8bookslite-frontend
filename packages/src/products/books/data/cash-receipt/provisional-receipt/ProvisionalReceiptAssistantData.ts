import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import type { CashReceiptAssistantConfig } from "@gr8books/frontend/products/books/types/cash-receipt/CashReceiptAssistantTypes";
import type { ProvisionalReceiptFormValues } from "@gr8books/frontend/products/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import type { AiAssistantTransactionPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

/**
 * AI Assistant module: works on Provisional Receipts only (no Copy From another module).
 * It prepares a new PVR, or prefills changes into a Draft PVR's edit page; the user saves either form.
 */
export const ProvisionalReceiptAssistant: CashReceiptAssistantConfig = {
  code: "PVR",
  label: "Provisional Receipt",
  document: "provisional_receipt",
  href: ProvisionalReceiptHref,
  canCopyCashAdvanceRefund: false,
  canUpdateDraft: true,
};

/**
 * Applies the changes the chat collected to a loaded Draft PVR. Only the fields the user gave change.
 * The amount goes on the line only when the receipt has a single line: with more lines it is not clear which one to change.
 */
export function applyProvisionalReceiptAssistantEditPrefill(
  values: ProvisionalReceiptFormValues,
  prefill: AiAssistantTransactionPrefill,
): { values: ProvisionalReceiptFormValues; amountSkipped: boolean } {
  const purpose = prefill.purpose?.trim() || undefined;
  const amount = prefill.amount && Number.isFinite(prefill.amount) && prefill.amount > 0 ? prefill.amount.toFixed(4) : undefined;
  const isSingleLine = values.lineEntries.length === 1;
  const customer = prefill.partyName && prefill.partyCode ? { customerName: prefill.partyName, partyCode: prefill.partyCode } : null;
  const next: ProvisionalReceiptFormValues = {
    ...values,
    ...(purpose ? { remarks: purpose } : {}),
    ...(customer ?? {}),
    lineEntries: values.lineEntries.map((entry) => ({
      ...entry,
      ...(customer ? { ...customer, partyName: customer.customerName } : {}),
      ...(isSingleLine && purpose ? { particulars: purpose } : {}),
      ...(isSingleLine && amount ? { grossReceipt: amount } : {}),
    })),
  };
  return { values: next, amountSkipped: Boolean(amount) && !isSingleLine };
}
