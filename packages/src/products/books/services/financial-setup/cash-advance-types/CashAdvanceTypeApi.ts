import {
  cashAdvanceTypesControllerCreateV1,
  cashAdvanceTypesControllerListV1,
  cashAdvanceTypesControllerSetStatusV1,
  cashAdvanceTypesControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/cash-advance-types/cash-advance-types";
import type { CashAdvanceTypeResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type CashAdvanceType = CashAdvanceTypeResponseDto;

export async function fetchCashAdvanceTypes(): Promise<CashAdvanceType[]> {
  return (await cashAdvanceTypesControllerListV1()).records;
}

export async function saveCashAdvanceType(
  value: Pick<CashAdvanceType, "advanceAccountId" | "name" | "description" | "liquidationTermId" | "limit" | "dueDateBasis" | "defaultPaymentTypeId" | "defaultDisbursementMethod"> & { code?: string },
  id?: string,
): Promise<CashAdvanceType> {
  // Cash and a Payment Type are mutually exclusive; always send both so the backend clears the other.
  const isCash = value.defaultDisbursementMethod === "CASH";
  const payload = {
    ...value,
    description: value.description ?? undefined,
    defaultDisbursementMethod: isCash ? ("CASH" as const) : null,
    defaultPaymentTypeId: isCash ? null : value.defaultPaymentTypeId,
  };
  return (id ? await cashAdvanceTypesControllerUpdateV1(id, payload) : await cashAdvanceTypesControllerCreateV1(payload)).record;
}

export async function setCashAdvanceTypeStatus(id: string, status: CashAdvanceType["status"]): Promise<CashAdvanceType> {
  return (await cashAdvanceTypesControllerSetStatusV1(id, { status })).record;
}
