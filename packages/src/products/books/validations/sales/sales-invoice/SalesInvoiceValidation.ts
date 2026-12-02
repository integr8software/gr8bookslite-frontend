import { z } from "zod";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  SalesInvoiceAccountEntry,
  SalesInvoiceFormValues,
  SalesInvoiceLineItem,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { SalesInvoiceReceiptLineBalance } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { getSalesInvoiceLineDiscountPercent } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";

export type SalesInvoiceValidationResult = {
  message?: string;
  isValid: boolean;
};

export function validateSalesInvoiceForm(
  values: SalesInvoiceFormValues,
): SalesInvoiceValidationResult {
  if (!values.vceCode.trim() && !values.vceName.trim()) {
    return { isValid: false, message: "Select a party code or party name." };
  }

  if (!values.transNo.trim()) {
    return { isValid: false, message: "Enter the transaction number." };
  }

  if (!values.documentDate.trim()) {
    return { isValid: false, message: "Enter the document date." };
  }

  if (!values.lineItems.some(salesInvoiceLineHasAmount)) {
    return {
      isValid: false,
      message: "Add at least one invoice line with quantity and unit price.",
    };
  }

  if (values.accountEntries.some((entry) =>
    (parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0) &&
    (!entry.accountCode.trim() || !entry.accountTitle.trim()),
  )) {
    return { isValid: false, message: "Select an account code and title for every accounting entry with an amount." };
  }

  return { isValid: true };
}

// A line copied from a Delivery Receipt cannot invoice more than its Unserved DR Qty.
// The backend checks the same rule on save.
export function validateSalesInvoiceReceiptQuantities(
  lineItems: SalesInvoiceLineItem[],
  receiptLineBalances: Record<string, SalesInvoiceReceiptLineBalance>,
): SalesInvoiceValidationResult {
  const overServed = lineItems.find((item) => {
    const balance = receiptLineBalances[item.id];
    return balance && parseMoneyNumberInput(item.quantity) > balance.unservedQty + 0.000001;
  });
  if (!overServed) return { isValid: true };
  const unservedQty = receiptLineBalances[overServed.id].unservedQty;
  return {
    isValid: false,
    message: `QTY for ${overServed.name || overServed.itemCode || "an item"} exceeds the Unserved DR Qty (${unservedQty}).`,
  };
}

// Line discount controls from Module Settings > Sales Invoice. Lines unchanged from the saved invoice are accepted.
export function validateSalesInvoiceDiscounts(
  lineItems: SalesInvoiceLineItem[],
  controls: { allowManual: boolean; maxPercent: number },
  savedLineItems: SalesInvoiceLineItem[] = [],
): SalesInvoiceValidationResult {
  const saved = new Map(savedLineItems.map((line) => [line.id, line]));
  const changed = lineItems.filter((line) => {
    if (parseMoneyNumberInput(line.discount) <= 0) return false;
    const previous = saved.get(line.id);
    return !previous || parseMoneyNumberInput(previous.discount) !== parseMoneyNumberInput(line.discount) ||
      (previous.discountMaintenanceId ?? "") !== (line.discountMaintenanceId ?? "");
  });
  const label = (line: SalesInvoiceLineItem) => line.name || line.itemCode || "an item";
  if (controls.maxPercent > 0) {
    const over = changed.find((line) => getSalesInvoiceLineDiscountPercent(line) > controls.maxPercent + 0.01);
    if (over) return { isValid: false, message: `Discount on ${label(over)} exceeds the maximum line discount of ${controls.maxPercent}%.` };
  }
  if (!controls.allowManual) {
    const manual = changed.find((line) => !line.discountMaintenanceId && !line.sourceDeliveryReceiptLineId);
    if (manual) return { isValid: false, message: `${label(manual)} has a manual discount; choose a discount from Discount Maintenance.` };
  }
  return { isValid: true };
}

// Same rules as the backend posting check: entries exist, each amount has an account code, debits equal credits.
export function validateSalesInvoiceAccountEntries(
  entries: SalesInvoiceAccountEntry[],
  lineItems: SalesInvoiceLineItem[] = [],
): SalesInvoiceValidationResult {
  const withAmount = entries.filter((entry) => parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0);
  if (withAmount.length === 0) {
    const hasAmount = lineItems.some((line) => parseMoneyNumberInput(line.price) * parseMoneyNumberInput(line.quantity) > 0);
    return hasAmount ? { isValid: false, message: "Add the accounting entries before posting the Sales Invoice." } : { isValid: true };
  }
  if (withAmount.some((entry) => !entry.accountCode.trim())) {
    return { isValid: false, message: "Select an account code for every accounting entry with an amount." };
  }
  const debit = Math.round(withAmount.reduce((sum, entry) => sum + parseMoneyNumberInput(entry.debit), 0) * 100);
  const credit = Math.round(withAmount.reduce((sum, entry) => sum + parseMoneyNumberInput(entry.credit), 0) * 100);
  if (debit !== credit) {
    return { isValid: false, message: `Accounting entries are not balanced: debit ${(debit / 100).toFixed(2)}, credit ${(credit / 100).toFixed(2)}.` };
  }
  return { isValid: true };
}

export const SalesInvoiceVoidReasonSchema = z
  .string()
  .trim()
  .min(3, "Enter the reason for voiding this Sales Invoice (at least 3 characters).")
  .max(500, "Reason must be 500 characters or fewer.");

export function validateSalesInvoiceVoidReason(reason: string): string | null {
  const result = SalesInvoiceVoidReasonSchema.safeParse(reason);
  return result.success ? null : (result.error.issues[0]?.message ?? "Enter a reason.");
}

function salesInvoiceLineHasAmount(item: SalesInvoiceLineItem) {
  return (
    parseMoneyNumberInput(item.quantity) > 0 &&
    parseMoneyNumberInput(item.price) > 0
  );
}
