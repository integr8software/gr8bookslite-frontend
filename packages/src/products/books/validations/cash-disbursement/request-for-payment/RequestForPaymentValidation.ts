import { z } from "zod";
import type {
  RequestForPaymentFormErrors,
  RequestForPaymentFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";

const schema = z.object({
  transactionNo: z.string().trim().min(1, "RFP No. is required."),
  documentDate: z.string().min(1, "Select an RFP Date."),
  dateNeeded: z.string().min(1, "Select Date Needed."),
  partyCode: z.string().trim().min(1, "Select a Payee."),
  partyName: z.string().trim().min(1, "Select a Payee."),
  paymentTypeId: z.string().trim().min(1, "Select a Payment Method."),
});

export function validateRequestForPaymentForm(values: RequestForPaymentFormValues): RequestForPaymentFormErrors {
  const errors: RequestForPaymentFormErrors = {};
  const result = schema.safeParse(values);

  if (!result.success) {
    for (const issue of result.error.issues) {
      errors[issue.path[0] as keyof RequestForPaymentFormValues] ??= issue.message;
    }
  }

  if (values.documentDate && values.dateNeeded && values.dateNeeded < values.documentDate) {
    errors.dateNeeded = "Date Needed cannot be earlier than Document Date.";
  }

  if (
    values.items.length === 0 ||
    values.items.every((item) => !item.particulars.trim() && (parseAmount(item.amount) ?? 0) <= 0)
  ) {
    errors.items = "Add at least one payment request item.";
  } else if (values.items.some((item) => !item.particulars.trim() || (parseAmount(item.amount) ?? 0) <= 0)) {
    errors.items = "Each item needs particulars and an amount greater than zero.";
  } else if (values.items.some((item) =>
    item.sourceModule && item.sourceAmountSnapshot !== undefined && (parseAmount(item.amount) ?? 0) > item.sourceAmountSnapshot
  )) {
    errors.items = "A copied amount cannot exceed its source line amount.";
  } else if (values.items.some((item) => {
    const rate = parseAmount(item.atcPercent ?? "0") ?? 0;
    return rate < 0 || rate > 100 || (item.atcTreatment === "Top Up" && rate >= 100);
  })) {
    errors.items = "ATC % must be from 0 to 100, and below 100 for Top Up.";
  }

  return errors;
}
