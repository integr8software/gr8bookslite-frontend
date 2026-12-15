import { z } from "zod";
import type {
  RevolvingFundReplenishmentFormErrors,
  RevolvingFundReplenishmentFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { RevolvingFundReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";

const draftSchema = z.object({
  transactionNo: z.string().trim().min(1, "RFR No. is required."),
  documentDate: z.string().min(1, "Select an RFR Date."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

const schema = z.object({
  transactionNo: z.string().trim().min(1, "RFR No. is required."),
  documentDate: z.string().min(1, "Select an RFR Date."),
  partyCode: z.string().trim().min(1, "Party Code is required."),
  fundId: z.string().trim().min(1, "Select the Revolving Fund."),
  partyName: z.string().trim().min(1, "Custodian Name is required."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

export function validateRevolvingFundReplenishmentForm(values: RevolvingFundReplenishmentFormValues): RevolvingFundReplenishmentFormErrors {
  const errors: RevolvingFundReplenishmentFormErrors = {};
  const result = (values.status === RevolvingFundReplenishmentStatuses.Draft ? draftSchema : schema).safeParse(values);
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors[issue.path[0] as keyof RevolvingFundReplenishmentFormValues] ??= issue.message;
    }
  }
  if (values.status === RevolvingFundReplenishmentStatuses.Draft) return errors;
  if (values.entries.length === 0 || values.entries.every((entry) => !entry.revolvingFundNo.trim() && (parseAmount(entry.amount) ?? 0) <= 0)) {
    errors.entries = "Add at least one revolving fund voucher entry.";
  } else if (
    values.entries.some(
      (entry) =>
        !entry.revolvingFundNo.trim() ||
        !(entry.employee?.trim() || entry.supplierName?.trim()) ||
        (parseAmount(entry.amount) ?? 0) <= 0,
    )
  ) {
    errors.entries = "Each entry needs a Revolving Fund Voucher, Employee, and Amount greater than zero.";
  }
  return errors;
}
