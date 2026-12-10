import type { CreditDebitTypesFormValues, CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export function createCreditDebitTypesFormValues(record?: CreditDebitTypesRecord): CreditDebitTypesFormValues {
  return record ? { memoKind: record.memoKind, memoType: record.memoType, purpose: record.purpose, defaultAccount: record.defaultAccount, status: record.status } : { memoKind: "Credit", memoType: "", purpose: "", defaultAccount: "", status: "Active" };
}
