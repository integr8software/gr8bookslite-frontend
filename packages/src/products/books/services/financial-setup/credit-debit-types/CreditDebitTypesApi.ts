import {
  creditDebitTypesControllerCreateV1,
  creditDebitTypesControllerFindAllV1,
  creditDebitTypesControllerFindOptionsV1,
  creditDebitTypesControllerUpdateStatusV1,
  creditDebitTypesControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/credit-debit-types/credit-debit-types";
import type {
  CreditDebitTypesFormValues,
  CreditDebitTypesListResult,
  CreditDebitTypesRecord,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export async function fetchCreditDebitTypes(): Promise<CreditDebitTypesListResult> {
  const response = await creditDebitTypesControllerFindAllV1();
  return {
    records: response.records.map((r) => ({
      id: r.id,
      memoKind: r.memoKind,
      memoType: r.memoType,
      purpose: r.purpose,
      defaultAccount: r.defaultAccount,
      status: r.status,
    })),
    permissions: {
      canView: response.permissions?.canView ?? false,
      canCreate: response.permissions?.canCreate ?? false,
      canUpdate: response.permissions?.canUpdate ?? false,
      canExport: response.permissions?.canExport ?? false,
    },
  };
}

// Company-access-only route: memo forms must not need CDM:view.
export async function fetchCreditDebitTypeOptions(): Promise<CreditDebitTypesRecord[]> {
  const response = await creditDebitTypesControllerFindOptionsV1();
  return response.records as CreditDebitTypesRecord[];
}

export async function saveCreditDebitTypes(
  values: CreditDebitTypesFormValues,
  id?: string,
): Promise<CreditDebitTypesRecord> {
  const response = id
    ? await creditDebitTypesControllerUpdateV1(id, values)
    : await creditDebitTypesControllerCreateV1(values);
  return response.record;
}

export async function changeCreditDebitTypesStatus(
  record: CreditDebitTypesRecord,
): Promise<CreditDebitTypesRecord> {
  const nextStatus = record.status === "Active" ? "Inactive" : "Active";
  const response = await creditDebitTypesControllerUpdateStatusV1(record.id, {
    status: nextStatus,
  });
  return response.record;
}

