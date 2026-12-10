import type { CashAdvanceFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";

export function applyCashAdvanceTypeAccount(
  values: CashAdvanceFormValues,
  account: Pick<CashAdvanceFormValues, "disbursementTypeId" | "accountCode" | "accountTitle">,
): CashAdvanceFormValues {
  if (values.disbursementTypeId === account.disbursementTypeId && values.accountCode === account.accountCode &&
    values.accountTitle === account.accountTitle) return values;
  return { ...values, ...account };
}
