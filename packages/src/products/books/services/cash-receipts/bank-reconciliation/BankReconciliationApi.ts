import type {
  BankReconciliationFormValues,
  BankReconciliationRecord,
} from "@gr8books/frontend/products/books/types/cash-receipts/bank-reconciliation/BankReconciliationTypes";

/**
 * Legacy header CRUD is not backed by the Bank Reconciliation API. Live saved
 * statements are read and changed through BankReconciliationPersistenceApi.
 */
export async function fetchBankReconciliationRecords(): Promise<BankReconciliationRecord[]> {
  return [];
}

export async function fetchBankReconciliationById(_id: string): Promise<BankReconciliationRecord | null> {
  return null;
}

export async function createBankReconciliationRecord(_values: BankReconciliationFormValues): Promise<BankReconciliationRecord> {
  throw new Error("Use the saved bank statement import to create a reconciliation.");
}

export async function updateBankReconciliationRecord(
  _id: string,
  _values: BankReconciliationFormValues,
): Promise<BankReconciliationRecord> {
  throw new Error("Bank reconciliation headers are not editable. Update saved SOA lines instead.");
}

export async function updateBankReconciliationStatus(
  _id: string,
  _status: BankReconciliationRecord["status"],
): Promise<BankReconciliationRecord> {
  throw new Error("Saved statement records do not have a header status workflow.");
}
