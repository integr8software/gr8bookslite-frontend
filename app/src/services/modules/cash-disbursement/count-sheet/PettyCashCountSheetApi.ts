"use client";

import {
  pettyCashCountSheetControllerCreate0V1,
  pettyCashCountSheetControllerDelete0V1,
  pettyCashCountSheetControllerFindAll0V1,
  pettyCashCountSheetControllerFindOne0V1,
  pettyCashCountSheetControllerFindUnreimbursedPcvs0V1,
  pettyCashCountSheetControllerFindUnreimbursedRevolvingFunds0V1,
  pettyCashCountSheetControllerGetDefaultBank0V1,
  pettyCashCountSheetControllerSuggestSheetNumber0V1,
  pettyCashCountSheetControllerUpdate0V1,
} from "@/app/src/generated/api/count-sheet/count-sheet";
import type {
  CreatePettyCashCountSheetDto,
  PettyCashCountSheetControllerFindAll0V1Params,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import type {
  PettyCashCountSheetFormValues,
  PettyCashCountSheetRecord,
  PettyCashCountVoucherItem,
} from "@/app/src/types/modules/cash-disbursement/count-sheet/PettyCashCountSheetTypes";

export async function fetchPettyCashCountSheetList(params?: PettyCashCountSheetControllerFindAll0V1Params): Promise<{
  records: PettyCashCountSheetRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  return pettyCashCountSheetControllerFindAll0V1(params);
}

export async function fetchPettyCashCountSheetById(id: string): Promise<PettyCashCountSheetRecord> {
  return pettyCashCountSheetControllerFindOne0V1(id);
}

function toCreateDto(values: PettyCashCountSheetFormValues): CreatePettyCashCountSheetDto {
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

export async function createPettyCashCountSheet(values: PettyCashCountSheetFormValues): Promise<PettyCashCountSheetRecord> {
  return pettyCashCountSheetControllerCreate0V1(toCreateDto(values));
}

export async function updatePettyCashCountSheet(id: string, values: PettyCashCountSheetFormValues): Promise<PettyCashCountSheetRecord> {
  return pettyCashCountSheetControllerUpdate0V1(id, toCreateDto(values));
}

export async function deletePettyCashCountSheet(id: string): Promise<{ message: string }> {
  return pettyCashCountSheetControllerDelete0V1(id);
}

export async function fetchSuggestedSheetNumber(branchUnitId?: number): Promise<{ sheetNo: string; temporarySheetNo?: string }> {
  return pettyCashCountSheetControllerSuggestSheetNumber0V1({ branchUnitId });
}

export async function fetchDefaultBank(): Promise<{ defaultBank: string | null }> {
  return pettyCashCountSheetControllerGetDefaultBank0V1();
}

export async function fetchUnreimbursedPcvs(search?: string): Promise<{ records: PettyCashCountVoucherItem[] }> {
  return pettyCashCountSheetControllerFindUnreimbursedPcvs0V1({ search });
}

export async function fetchUnreimbursedRevolvingFunds(search?: string): Promise<{ records: PettyCashCountVoucherItem[] }> {
  return pettyCashCountSheetControllerFindUnreimbursedRevolvingFunds0V1({ search });
}
