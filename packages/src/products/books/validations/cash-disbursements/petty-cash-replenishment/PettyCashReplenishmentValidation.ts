import { z } from "zod";
import type {
  PettyCashReplenishmentFormErrors,
  PettyCashReplenishmentFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { PettyCashReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";

const draftSchema = z.object({
  transactionNo: z.string().trim().min(1, "PCR No. is required."),
  documentDate: z.string().min(1, "Select a PCR Date."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

const schema = z.object({
  transactionNo: z.string().trim().min(1, "PCR No. is required."),
  documentDate: z.string().min(1, "Select a PCR Date."),
  partyCode: z.string().trim().min(1, "Party Code is required."),
  fundId: z.string().trim().min(1, "Select the Petty Cash Fund."),
  partyName: z.string().trim().min(1, "Custodian Name is required."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

export function validatePettyCashReplenishmentForm(values: PettyCashReplenishmentFormValues): PettyCashReplenishmentFormErrors {
  const errors: PettyCashReplenishmentFormErrors = {};
  const result = (values.status === PettyCashReplenishmentStatuses.Draft ? draftSchema : schema).safeParse(values);
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors[issue.path[0] as keyof PettyCashReplenishmentFormValues] ??= issue.message;
    }
  }
  if (values.status === PettyCashReplenishmentStatuses.Draft) return errors;
  if (values.entries.length === 0 || values.entries.every((entry) => !entry.pettyCashNo.trim() && (parseAmount(entry.amount) ?? 0) <= 0)) {
    errors.entries = "Add at least one petty cash voucher entry.";
  } else if (
    values.entries.some(
      (entry) =>
        !entry.pettyCashNo.trim() ||
        !(entry.employee?.trim() || entry.supplierName?.trim()) ||
        (parseAmount(entry.amount) ?? 0) <= 0,
    )
  ) {
    errors.entries = "Each entry needs a Petty Cash Voucher, Employee, and Amount greater than zero.";
  }
  return errors;
}
