import {
  cashAdvanceTypeControllerCreateV1,
  cashAdvanceTypeControllerListV1,
  cashAdvanceTypeControllerSetStatusV1,
  cashAdvanceTypeControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/cash-advance-type/cash-advance-type";
import type { CashAdvanceTypeResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type CashAdvanceType = CashAdvanceTypeResponseDto;

export async function fetchCashAdvanceTypes(): Promise<CashAdvanceType[]> {
  return (await cashAdvanceTypeControllerListV1()).records;
}

export async function saveCashAdvanceType(
  value: Pick<CashAdvanceType, "advanceDisbursementTypeId" | "name" | "description" | "liquidationTermId" | "limit" | "dueDateBasis" | "defaultPaymentTypeId" | "defaultDisbursementMethod"> & { code?: string },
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
  return (id ? await cashAdvanceTypeControllerUpdateV1(id, payload) : await cashAdvanceTypeControllerCreateV1(payload)).record;
}

export async function setCashAdvanceTypeStatus(id: string, status: CashAdvanceType["status"]): Promise<CashAdvanceType> {
  return (await cashAdvanceTypeControllerSetStatusV1(id, { status })).record;
}
