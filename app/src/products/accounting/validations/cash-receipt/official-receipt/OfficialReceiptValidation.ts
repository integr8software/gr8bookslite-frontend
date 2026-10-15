import { parseMoneyNumberInput } from "@/app/src/shared/utils/money.util";
import type {
  OfficialReceiptFormValues,
  OfficialReceiptLineEntry,
} from "@/app/src/products/accounting/types/cash-receipt/official-receipt/OfficialReceiptTypes";

export type OfficialReceiptValidationResult = {
  message?: string;
  isValid: boolean;
};

export function validateOfficialReceiptForm(
  values: OfficialReceiptFormValues,
): OfficialReceiptValidationResult {
  if (!values.paymentType.trim()) {
    return { isValid: false, message: "Select a payment type." };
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

  if (!values.lineEntries.some(officialReceiptEntryHasPostableAmount)) {
    return {
      isValid: false,
      message: "Add at least one receipt entry with an amount.",
    };
  }

  return { isValid: true };
}

function officialReceiptEntryHasPostableAmount(entry: OfficialReceiptLineEntry) {
  return (
    parseMoneyNumberInput(entry.grossReceipt) > 0 ||
    parseMoneyNumberInput(entry.debit) > 0 ||
    parseMoneyNumberInput(entry.credit) > 0
  );
}
