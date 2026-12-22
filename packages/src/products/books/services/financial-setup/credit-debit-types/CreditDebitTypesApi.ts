import {
  creditDebitTypesControllerCreateV1,
  creditDebitTypesControllerFindAllV1,
  creditDebitTypesControllerFindOptionsV1,
  creditDebitTypesControllerUpdateStatusV1,
  creditDebitTypesControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/credit-debit-types/credit-debit-types";
import type { CreditDebitTypesRecordResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CreditDebitTypesFormValues,
  CreditDebitTypesListResult,
  CreditDebitTypesRecord,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

// The API uses CREDIT/DEBIT and ACTIVE/INACTIVE; screens use the labels.
function mapRecord(record: CreditDebitTypesRecordResponseDto): CreditDebitTypesRecord {
  return {
    id: record.id,
    memoKind: record.memoKind === "DEBIT" ? "Debit" : "Credit",
    name: record.name,
    description: record.description,
    defaultCoaId: record.defaultCoaId ?? "",
    defaultCoaCode: record.defaultCoaCode ?? "",
    defaultCoaTitle: record.defaultCoaTitle ?? "",
    status: record.status === "ACTIVE" ? "Active" : "Inactive",
  };
}

const toStatus = (status: CreditDebitTypesFormValues["status"]) => (status === "Active" ? "ACTIVE" : "INACTIVE");

export async function fetchCreditDebitTypes(): Promise<CreditDebitTypesListResult> {
  const response = await creditDebitTypesControllerFindAllV1();
  return {
    records: response.records.map(mapRecord),
    permissions: {
      canView: response.permissions?.canView ?? false,
      canCreate: response.permissions?.canCreate ?? false,
      canUpdate: response.permissions?.canUpdate ?? false,
      canExport: response.permissions?.canExport ?? false,
      canImport: response.permissions?.canImport ?? response.permissions?.canCreate ?? false,
    },
  };
}

export async function fetchCreditDebitTypeOptions(): Promise<CreditDebitTypesRecord[]> {
  const response = await creditDebitTypesControllerFindOptionsV1();
  return response.records.map(mapRecord);
}

export async function saveCreditDebitTypes(
  values: CreditDebitTypesFormValues,
  id?: string,
): Promise<CreditDebitTypesRecord> {
  const body = { ...values, memoKind: values.memoKind === "Debit" ? "DEBIT" : "CREDIT", status: toStatus(values.status) } as const;
  const response = id
    ? await creditDebitTypesControllerUpdateV1(id, body)
    : await creditDebitTypesControllerCreateV1(body);
  return mapRecord(response.record);
}

export async function changeCreditDebitTypesStatus(
  record: CreditDebitTypesRecord,
): Promise<CreditDebitTypesRecord> {
  const response = await creditDebitTypesControllerUpdateStatusV1(record.id, {
    status: toStatus(record.status === "Active" ? "Inactive" : "Active"),
  });
  return mapRecord(response.record);
}
