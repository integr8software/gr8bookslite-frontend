import { z } from "zod";
import type {
  PettyCashVoucherFormErrors,
  PettyCashVoucherFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { PettyCashVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";

const draftSchema = z.object({
  transactionNo: z.string().trim().min(1, "PCV No. is required."),
  documentDate: z.string().min(1, "Select a PCV Date."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

const schema = z.object({
  transactionNo: z.string().trim().min(1, "PCV No. is required."),
  documentDate: z.string().min(1, "Select a PCV Date."),
  partyCode: z.string().trim().min(1, "Party Code is required."),
  fundId: z.string().trim().min(1, "Select the Petty Cash Fund."),
  partyName: z.string().trim().min(1, "Party/Requestor Name is required."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});

export function validatePettyCashVoucherForm(values: PettyCashVoucherFormValues): PettyCashVoucherFormErrors {
  const errors: PettyCashVoucherFormErrors = {};
  const result = (values.status === PettyCashVoucherStatuses.Draft ? draftSchema : schema).safeParse(values);
  if (!result.success) for (const issue of result.error.issues) errors[issue.path[0] as keyof PettyCashVoucherFormValues] ??= issue.message;
  if (values.status === PettyCashVoucherStatuses.Draft) return errors;
  if (values.items.length === 0 || values.items.every((item) => !item.disbursementType.trim() && !item.supplierName.trim() && (parseAmount(item.amount) ?? 0) <= 0))
    errors.items = "Add at least one petty cash item.";
  else if (values.items.some((item) => !item.disbursementType.trim() || !item.supplierName.trim() || (parseAmount(item.amount) ?? 0) <= 0))
    errors.items = "Each item needs a Disbursement Type, Supplier, and an Amount greater than zero.";
  return errors;
}
