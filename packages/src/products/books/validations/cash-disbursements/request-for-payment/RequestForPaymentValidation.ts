import { z } from "zod";
import type {
  RequestForPaymentFormErrors,
  RequestForPaymentFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { calculateRequestForPaymentTotals, formatRequestForPaymentAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import { toManilaDateValue } from "@gr8books/frontend/shared/utils/date.util";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";
import type { PaymentTypeClassification } from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeTypes";

/** Same limit as the backend DTOs for header Remarks and line Particulars. */
const RequestForPaymentTextMaxLength = 500;

const schema = z.object({
  transactionNo: z.string().trim().min(1, "RFP No. is required."),
  documentDate: z.string().min(1, "Select an RFP Date."),
  dateNeeded: z.string().min(1, "Select Date Needed."),
  partyCode: z.string().trim().min(1, "Select a Requestor."),
  partyName: z.string().trim().min(1, "Select a Requestor."),
  // Payment Method is optional: without one the request can be paid by a Cash or Disbursement Voucher.
  paymentTypeName: z.string().trim().optional(),
  remarks: z.string().max(RequestForPaymentTextMaxLength, `Remarks cannot exceed ${RequestForPaymentTextMaxLength} characters.`).optional(),
});

function getPaymentScheduleError(values: RequestForPaymentFormValues) {
  const rows = values.paymentSchedules ?? [];
  if (rows.length === 0) return undefined;
  for (const [index, row] of rows.entries()) {
    if (!(row.amount > 0)) return `Payment Schedule row ${index + 1} needs an amount greater than zero.`;
    if (!row.dueDate) return `Payment Schedule row ${index + 1} needs a due date.`;
    if (row.dueDate < values.documentDate) return `Payment Schedule row ${index + 1} cannot be due earlier than the RFP Date.`;
  }
  const total = formatRequestForPaymentAmount(rows.reduce((sum, row) => sum + row.amount, 0));
  const netPayable = formatRequestForPaymentAmount(calculateRequestForPaymentTotals(values.items).totalAmount);
  return total === netPayable ? undefined : `Payment Schedule total (${total}) must equal the net payable amount (${netPayable}).`;
}

export function validateRequestForPaymentForm(
  values: RequestForPaymentFormValues,
  paymentClassification?: PaymentTypeClassification,
): RequestForPaymentFormErrors {
  const errors: RequestForPaymentFormErrors = {};
  const result = schema.safeParse(values);

  if (!result.success) {
    for (const issue of result.error.issues) {
      errors[issue.path[0] as keyof RequestForPaymentFormValues] ??= issue.message;
    }
  }

  // Date Needed is a date-time: any time on or after the RFP Date (compared as Manila calendar dates).
  if (values.documentDate && values.dateNeeded && toManilaDateValue(values.dateNeeded) < values.documentDate) {
    errors.dateNeeded = "Date Needed cannot be earlier than Document Date.";
  }

  if (paymentClassification === "Check") {
    const scheduleError = getPaymentScheduleError(values);
    if (scheduleError) errors.paymentSchedules = scheduleError;
  }

  const isBankTransfer = paymentClassification === "Bank Transfer";
  const isDigitalWallet = paymentClassification === "Digital Wallet";
  if (isDigitalWallet && !values.bankAccountNo?.trim()) errors.bankId = "Select a Bank.";
  if (isBankTransfer) {
    if (!values.bankAccountNo?.trim()) errors.bankId = "Select a From Bank.";
    if (!values.toBank?.trim()) errors.toBank = "Enter a To Bank.";
    if (!values.toAccountNo?.trim()) errors.toAccountNo = "Enter an Account No.";
  }

  if (
    values.items.length === 0 ||
    values.items.every((item) => !item.particulars.trim() && (parseAmount(item.amount) ?? 0) <= 0)
  ) {
    errors.items = "Add at least one payment request item.";
  } else if (values.items.some((item) => (parseAmount(item.amount) ?? 0) <= 0)) {
    // Particulars are optional, as in Cash and Disbursement Vouchers.
    errors.items = "Each item needs an amount greater than zero.";
  } else if (values.items.some((item) => item.particulars.length > RequestForPaymentTextMaxLength)) {
    errors.items = `Particulars cannot exceed ${RequestForPaymentTextMaxLength} characters.`;
  } else if (values.items.some((item) => !item.disbursementType.trim())) {
    errors.items = "Each item needs a Disbursement Type.";
  } else if (values.items.some((item) => !item.supplierName.trim())) {
    errors.items = "Each item needs a Vendor Name.";
  } else if (values.items.some((item) => (item.atcTreatment ?? "None") !== "None" && !item.atcCode.trim())) {
    errors.items = "Select an EWT Code on each item with an EWT Treatment.";
  } else if (values.items.some((item) =>
    item.sourceModule && item.sourceAmountSnapshot !== undefined && (parseAmount(item.amount) ?? 0) > item.sourceAmountSnapshot
  )) {
    errors.items = "A copied amount cannot exceed its source line amount.";
  } else if (values.items.some((item) => {
    const rate = parseAmount((item.atcPercent ?? "0").replace("%", "")) ?? 0;
    return rate < 0 || rate > 100 || (item.atcTreatment === "Gross Up" && rate >= 100);
  })) {
    errors.items = "EWT % must be from 0 to 100, and below 100 for Gross Up.";
  }

  return errors;
}
