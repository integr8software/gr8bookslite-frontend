import { z } from "zod";
import type {
  RevolvingFundFormErrors,
  RevolvingFundFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { RevolvingFundStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";

const draftSchema = z.object({
  transactionNo: z.string().trim().min(1, "RF No. is required."),
  documentDate: z.string().min(1, "Select an RF Date."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

const schema = z.object({
  transactionNo: z.string().trim().min(1, "RF No. is required."),
  documentDate: z.string().min(1, "Select an RF Date."),
  partyCode: z.string().trim().min(1, "Party Code is required."),
  fundId: z.string().trim().min(1, "Select the Revolving Fund."),
  partyName: z.string().trim().min(1, "Requestor Name is required."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

export function validateRevolvingFundForm(values: RevolvingFundFormValues): RevolvingFundFormErrors {
  const errors: RevolvingFundFormErrors = {};
  const result = (values.status === RevolvingFundStatuses.Draft ? draftSchema : schema).safeParse(values);
  if (!result.success) for (const issue of result.error.issues) errors[issue.path[0] as keyof RevolvingFundFormValues] ??= issue.message;
  if (values.status === RevolvingFundStatuses.Draft) return errors;
  if (values.items.length === 0 || values.items.every((item) => !item.disbursementType.trim() && !item.supplierName.trim() && (parseAmount(item.amount) ?? 0) <= 0))
    errors.items = "Add at least one revolving fund item.";
  else if (values.items.some((item) => !item.disbursementType.trim() || !item.supplierName.trim() || (parseAmount(item.amount) ?? 0) <= 0))
    errors.items = "Each item needs a Disbursement Type, Supplier, and an Amount greater than zero.";
  return errors;
}
