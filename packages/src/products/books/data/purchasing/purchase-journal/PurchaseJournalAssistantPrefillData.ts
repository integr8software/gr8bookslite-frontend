import {
  createBlankPurchaseJournalAccountingEntry,
  getPurchaseJournalDueDate,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalData";
import type { PurchaseJournalAccountingEntry, PurchaseJournalFormValues } from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import type { AiAssistantPurchaseJournalPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { roundCurrency } from "@gr8books/frontend/shared/utils/currency.util";

/**
 * Builds balanced PJ accounting entries from the chat: one debit row per expense line, then one
 * credit row on the payable account for the total, charged to the Vendor.
 */
export function createPurchaseJournalAssistantEntries(prefill: AiAssistantPurchaseJournalPrefill): PurchaseJournalAccountingEntry[] {
  const partyCode = prefill.vendorCode?.trim() ?? "";
  const partyName = prefill.vendorName?.trim() ?? "";
  const responsibilityCenter = prefill.responsibilityCenterName?.trim() ?? "";
  const refNo = prefill.invoiceNo?.trim() ?? "";
  const lines = prefill.lines.filter((line) => Number.isFinite(line.amount) && line.amount > 0);
  if (!lines.length) return [];

  const debitRows = lines.map((line) =>
    createBlankPurchaseJournalAccountingEntry({
      accountId: line.accountId || undefined,
      accountCode: line.accountCode,
      accountTitle: line.accountName,
      debit: roundCurrency(line.amount),
      credit: 0,
      partyCode,
      partyName,
      particulars: line.particulars,
      responsibilityCenter,
      refNo,
    }),
  );
  const total = roundCurrency(lines.reduce((sum, line) => sum + line.amount, 0));
  const creditRow = createBlankPurchaseJournalAccountingEntry({
    accountId: prefill.payableAccount.accountId || undefined,
    accountCode: prefill.payableAccount.accountCode,
    accountTitle: prefill.payableAccount.accountName,
    debit: 0,
    credit: total,
    partyCode,
    partyName,
    particulars: refNo ? `Payable to ${partyName || partyCode} · Invoice ${refNo}` : `Payable to ${partyName || partyCode}`,
    responsibilityCenter,
    refNo,
  });

  return [...debitRows, creditRow];
}

/** Applies the chat's PJ choices to a new Purchase Journal: Vendor, invoice (and its due date), RC and balanced entries. */
export function applyPurchaseJournalAssistantPrefill(
  values: PurchaseJournalFormValues,
  prefill: AiAssistantPurchaseJournalPrefill | null,
): PurchaseJournalFormValues {
  if (!prefill) return values;

  const invoiceDate = prefill.invoiceDate?.trim() || values.invoiceDate;
  const entries = createPurchaseJournalAssistantEntries(prefill);

  return {
    ...values,
    vceCode: prefill.vendorCode?.trim() || values.vceCode,
    vceName: prefill.vendorName?.trim() || values.vceName,
    invoiceNo: prefill.invoiceNo?.trim() || values.invoiceNo,
    invoiceDate,
    dueDate: getPurchaseJournalDueDate(invoiceDate || values.journalDate, values.terms),
    responsibilityCenterId: prefill.responsibilityCenterId?.trim() || values.responsibilityCenterId,
    responsibilityCenter: prefill.responsibilityCenterName?.trim() || values.responsibilityCenter,
    accountingEntries: entries.length ? entries : values.accountingEntries,
  };
}
