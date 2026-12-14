import { z } from "zod";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { CollectionReceiptFormValues } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import { ReceiptAccountNumberMaxLength } from "@gr8books/frontend/shared/constants/accounts/AccountNumberLimits";

export type CollectionReceiptValidationResult = { isValid: boolean; message?: string };

const CollectionReceiptDraftSchema = z.object({
  receiptDate: z.iso.date("Enter a valid document date."),
  currency: z.string().trim().min(1, "Select a currency."),
  exchangeRate: z.coerce.number().finite().positive("Enter a valid exchange rate."),
  lineEntries: z.array(z.unknown()).min(1, "Add at least one receipt entry."),
});

export function validateCollectionReceiptForm(values: CollectionReceiptFormValues, saveAsDraft = false): CollectionReceiptValidationResult {
  const draftResult = CollectionReceiptDraftSchema.safeParse(values);
  if (!draftResult.success) {
    return { isValid: false, message: draftResult.error.issues[0]?.message };
  }
  if (saveAsDraft) return { isValid: true };

  if (!values.paymentType.trim()) return { isValid: false, message: "Select a payment method." };
  if (/transfer|instapay|pesonet|wire/i.test(values.paymentType)) {
    if (!values.fromBank?.trim()) return { isValid: false, message: "Select a From Bank." };
    if (!values.fromAccountNo?.trim()) return { isValid: false, message: "Select a From Account No." };
    if (!values.toBank?.trim()) return { isValid: false, message: "Enter a To Bank." };
    if (!values.toAccountNo?.trim()) return { isValid: false, message: "Enter a To Account No." };
    if (values.toAccountNo.trim().length > ReceiptAccountNumberMaxLength) {
      return { isValid: false, message: `To Account No. must be ${ReceiptAccountNumberMaxLength} characters or fewer.` };
    }
  }
  if (!values.settlementAccountCode?.trim()) {
    return { isValid: false, message: "Select a payment account with an account code before saving the receipt." };
  }
  if (!values.customerName.trim()) return { isValid: false, message: "Select a party name." };
  if (!values.receiptNo.trim()) return { isValid: false, message: "Enter the transaction number." };

  for (const [index, entry] of values.lineEntries.entries()) {
    // A line with its own saved account (e.g. a Cash Advance refund) may leave the Collection Type blank.
    const hasOwnAccount = Boolean(entry.accountId?.trim() && entry.accountCode.trim());
    if (!entry.collectionType.trim() && !hasOwnAccount) {
      return { isValid: false, message: `Select a collection type for entry ${index + 1}.` };
    }
    if (parseMoneyNumberInput(entry.grossReceipt) <= 0) {
      return { isValid: false, message: `Enter an amount greater than zero for entry ${index + 1}.` };
    }
  }
  return { isValid: true };
}
