import type { CreditDebitMaintenanceFormValues, CreditDebitMaintenanceRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";

export function createCreditDebitMaintenanceFormValues(record?: CreditDebitMaintenanceRecord): CreditDebitMaintenanceFormValues {
  return record ? { memoKind: record.memoKind, memoType: record.memoType, purpose: record.purpose, defaultAccount: record.defaultAccount, status: record.status } : { memoKind: "Credit", memoType: "", purpose: "", defaultAccount: "", status: "Active" };
}
