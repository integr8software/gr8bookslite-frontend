import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  ProvisionalReceiptFormValues,
  ProvisionalReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";

export type ProvisionalReceiptValidationResult = {
  message?: string;
  isValid: boolean;
};

export function validateProvisionalReceiptForm(values: ProvisionalReceiptFormValues): ProvisionalReceiptValidationResult {
  if (!values.paymentType.trim()) {
    return { isValid: false, message: "Select a payment method." };
  }

  if (/transfer|instapay|pesonet|wire/i.test(values.paymentType)) {
    if (!values.fromBank?.trim()) return { isValid: false, message: "Select a From Bank." };
    if (!values.fromAccountNo?.trim()) return { isValid: false, message: "Select a From Account No." };
    if (!values.toBank?.trim()) return { isValid: false, message: "Enter a To Bank." };
    if (!values.toAccountNo?.trim()) return { isValid: false, message: "Enter a To Account No." };
  }

  if (!values.customerName.trim()) {
    return { isValid: false, message: "Select a party name." };
  }

  if (!values.receiptNo.trim()) {
    return { isValid: false, message: "Enter the transaction number." };
  }

  if (!values.receiptDate.trim()) {
    return { isValid: false, message: "Enter the document date." };
  }

  if (!values.lineEntries.some(provisionalReceiptEntryHasPostableAmount)) {
    return {
      isValid: false,
      message: "Add at least one receipt entry with an amount.",
    };
  }

  return { isValid: true };
}

function provisionalReceiptEntryHasPostableAmount(entry: ProvisionalReceiptLineEntry) {
  return parseMoneyNumberInput(entry.grossReceipt) > 0 || parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0;
}
