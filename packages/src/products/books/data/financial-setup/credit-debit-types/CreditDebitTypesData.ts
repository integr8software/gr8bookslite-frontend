import type { CreditDebitTypesFormValues, CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export function createCreditDebitTypesFormValues(record?: CreditDebitTypesRecord): CreditDebitTypesFormValues {
  return record
    ? { memoKind: record.memoKind, name: record.name, description: record.description, defaultCoaId: record.defaultCoaId, status: record.status }
    : { memoKind: "Credit", name: "", description: "", defaultCoaId: "", status: "Active" };
}
