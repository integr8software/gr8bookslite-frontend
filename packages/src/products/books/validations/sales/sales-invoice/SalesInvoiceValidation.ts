import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  SalesInvoiceFormValues,
  SalesInvoiceLineItem,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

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

function salesInvoiceLineHasAmount(item: SalesInvoiceLineItem) {
  return (
    parseMoneyNumberInput(item.quantity) > 0 &&
    parseMoneyNumberInput(item.price) > 0
  );
}
