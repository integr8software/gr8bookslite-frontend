"use client";

import {
  countSheetControllerCreateV1,
  countSheetControllerDeleteV1,
  countSheetControllerFindAllV1,
  countSheetControllerFindOneV1,
  countSheetControllerFindUnreimbursedPcvsV1,
  countSheetControllerFindUnreimbursedRevolvingFundsV1,
  countSheetControllerGetDefaultBankV1,
  countSheetControllerSuggestSheetNumberV1,
  countSheetControllerUpdateV1,
} from "@/app/src/generated/api/count-sheet/count-sheet";
import type {
  CreateCountSheetDto,
  CountSheetControllerFindAllV1Params,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CountSheetFormValues,
  CountSheetRecord,
  PettyCashCountVoucherItem,
} from "@/app/src/types/modules/cash-disbursement/count-sheet/CountSheetTypes";

export async function fetchCountSheetList(params?: CountSheetControllerFindAllV1Params): Promise<{
  records: CountSheetRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  return countSheetControllerFindAllV1(params);
}

export async function fetchCountSheetById(id: string): Promise<CountSheetRecord> {
  return countSheetControllerFindOneV1(id);
}

function toCreateDto(values: CountSheetFormValues): CreateCountSheetDto {
  return {
    sheetNo: values.sheetNo,
    countDate: values.countDate,
    countTime: values.countTime,
    fundType: values.fundType,
    pettyCashFundId: values.pettyCashFundId || undefined,
    pettyCashFundName: values.pettyCashFundName,
    fundCode: values.fundCode,
    custodianName: values.custodianName,
    countedBy: values.countedBy,
    location: values.location,
    remarks: values.remarks,
    authorizedFundAmount: values.authorizedFundAmount,
    status: values.status,
    preparedByName: values.preparedByName,
    preparedByTitle: values.preparedByTitle,
    witnessedByName: values.witnessedByName,
    witnessedByTitle: values.witnessedByTitle,
    approvedByName: values.approvedByName,
    approvedByTitle: values.approvedByTitle,
    denominations: values.denominations.map(({ denomination, quantity, amount }) => ({ denomination, quantity, amount })),
    checks: values.checks.map(({ bankPayee, checkNo, checkDate, amount }) => ({ bankPayee, checkNo, checkDate: checkDate ?? undefined, amount })),
    vouchers: values.vouchers.map(({ pcvId, pcvNo, pcvDate, payeeParticulars, amount }) => ({
      pcvId: pcvId ?? undefined,
      pcvNo,
      pcvDate: pcvDate ?? undefined,
      payeeParticulars,
      amount,
    })),
  };
}

export async function createCountSheet(values: CountSheetFormValues): Promise<CountSheetRecord> {
  return countSheetControllerCreateV1(toCreateDto(values));
}

export async function updateCountSheet(id: string, values: CountSheetFormValues): Promise<CountSheetRecord> {
  return countSheetControllerUpdateV1(id, toCreateDto(values));
}

export async function deleteCountSheet(id: string): Promise<{ message: string }> {
  return countSheetControllerDeleteV1(id);
}

export async function fetchSuggestedSheetNumber(branchUnitId?: number): Promise<{ sheetNo: string; temporarySheetNo?: string }> {
  return countSheetControllerSuggestSheetNumberV1({ branchUnitId });
}

export async function fetchDefaultBank(): Promise<{ defaultBank: string | null }> {
  return countSheetControllerGetDefaultBankV1();
}

export async function fetchUnreimbursedPcvs(search?: string): Promise<{ records: PettyCashCountVoucherItem[] }> {
  return countSheetControllerFindUnreimbursedPcvsV1({ search });
}

export async function fetchUnreimbursedRevolvingFunds(search?: string): Promise<{ records: PettyCashCountVoucherItem[] }> {
  return countSheetControllerFindUnreimbursedRevolvingFundsV1({ search });
}
