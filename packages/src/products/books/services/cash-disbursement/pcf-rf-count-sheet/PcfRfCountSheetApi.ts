"use client";

import { currencyDenominationControllerListV1 } from "@gr8books/frontend/shared/generated/api/currency-denominations/currency-denominations";
import {
  pcfRfCountSheetControllerCreateV1,
  pcfRfCountSheetControllerDeleteV1,
  pcfRfCountSheetControllerFindAllV1,
  pcfRfCountSheetControllerFindDuplicatesV1,
  pcfRfCountSheetControllerRetainExcessV1,
  pcfRfCountSheetControllerFindOneV1,
  pcfRfCountSheetControllerFindSourcesV1,
  pcfRfCountSheetControllerSuggestSheetNumberV1,
  pcfRfCountSheetControllerUpdateStatusV1,
  pcfRfCountSheetControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/pcf-rf-count-sheet/pcf-rf-count-sheet";
import type {
  CreatePcfRfCountSheetDto,
  PcfRfCountSheetControllerFindAllV1Params,
  PcfRfCountSheetResponseDto,
  UpdatePcfRfCountSheetStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { createPcfRfCountSheetPayload, mapPcfRfCountSheetRecord } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import type {
  PcfRfCountSheetCheckItem,
  PcfRfCountSheetDuplicate,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetFundType,
  PcfRfCountSheetRecord,
  PcfRfCountSheetSaveStatus,
  PcfRfCountSheetVoucherItem,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

const EmployeePartyType = "EMPLOYEE";

export async function fetchPcfRfCountSheetList(params?: PcfRfCountSheetControllerFindAllV1Params): Promise<{
  records: PcfRfCountSheetRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const response = await pcfRfCountSheetControllerFindAllV1(params);
  return { records: response.records.map((record: PcfRfCountSheetResponseDto) => mapPcfRfCountSheetRecord(record)), pagination: response.pagination };
}

export async function fetchPcfRfCountSheetById(id: string): Promise<PcfRfCountSheetRecord> {
  return mapPcfRfCountSheetRecord(await pcfRfCountSheetControllerFindOneV1(id));
}

export async function savePcfRfCountSheet(
  values: PcfRfCountSheetFormValues,
  status: PcfRfCountSheetSaveStatus,
  branchUnitId?: number | null,
): Promise<PcfRfCountSheetRecord> {
  const payload: CreatePcfRfCountSheetDto = createPcfRfCountSheetPayload(values, status, branchUnitId);
  if (values.id) {
    // The fund type and branch are fixed once the count sheet exists.
    const { fundType: _fundType, branchUnitId: _branchUnitId, ...update } = payload;
    return mapPcfRfCountSheetRecord(await pcfRfCountSheetControllerUpdateV1(values.id, update));
  }
  return mapPcfRfCountSheetRecord(await pcfRfCountSheetControllerCreateV1(payload));
}

export async function deletePcfRfCountSheet(id: string): Promise<{ message: string }> {
  return pcfRfCountSheetControllerDeleteV1(id);
}

/** Recall to Draft, cancel or uncancel. Approve and disapprove go through Approval Management. */
export async function updatePcfRfCountSheetStatus(id: string, status: UpdatePcfRfCountSheetStatusDtoStatus): Promise<PcfRfCountSheetRecord> {
  return mapPcfRfCountSheetRecord(await pcfRfCountSheetControllerUpdateStatusV1(id, { status }));
}

/** Keeps recognized overage in the fund (authorized funding adjustment); 0 reverses it. Needs Fund Maintenance update permission. */
export async function retainPcfRfCountSheetExcess(id: string, amount: number, remarks: string): Promise<PcfRfCountSheetRecord> {
  return mapPcfRfCountSheetRecord(await pcfRfCountSheetControllerRetainExcessV1(id, { amount, ...(remarks.trim() ? { remarks: remarks.trim() } : {}) }));
}

/** Submitted sheets of the same fund type, custodian and date, for a warning. Saving is never blocked by them. */
export async function fetchPcfRfCountSheetDuplicates(
  fundType: PcfRfCountSheetFundType,
  fundId: string,
  countDate: string,
  excludeId?: string,
): Promise<PcfRfCountSheetDuplicate[]> {
  const response = await pcfRfCountSheetControllerFindDuplicatesV1({ fundType, fundId, countDate, ...(excludeId ? { excludeId } : {}) });
  return response.records;
}

/** Next number from the fund type's own sequence (PCCS for petty cash, RFCS for revolving fund). */
export async function fetchPcfRfSuggestedSheetNumber(fundType: PcfRfCountSheetFundType, branchUnitId?: number) {
  return pcfRfCountSheetControllerSuggestSheetNumberV1({ fundType, branchUnitId });
}

/** The employee party linked to the logged-in user, if any. */
/** What the count reconciles for one fund at the Date and Time of Count: authorized amount, outstanding vouchers and checks. */
export async function fetchPcfRfCountSheetSources(
  fundId: string,
  countDate: string,
  countTime: string,
): Promise<{
  settlementAdjustmentAmount: number;
  authorizedAmount: number;
  currencyCode: string;
  checks: PcfRfCountSheetCheckItem[];
  vouchers: PcfRfCountSheetVoucherItem[];
  unreleasedCheckTotal: number;
  outstandingVoucherTotal: number;
}> {
  const response = await pcfRfCountSheetControllerFindSourcesV1({ fundId, countDate, countTime });
  return {
    settlementAdjustmentAmount: response.settlementAdjustmentAmount,
    authorizedAmount: response.authorizedAmount,
    currencyCode: response.currencyCode,
    unreleasedCheckTotal: response.unreleasedCheckTotal,
    outstandingVoucherTotal: response.outstandingVoucherTotal,
    checks: response.checks.map((check) => ({
      key: check.key,
      dvId: check.dvId,
      dvNo: check.dvNo,
      checkDate: check.date ?? null,
      bankName: check.bankName,
      checkNo: check.checkNo,
      payee: check.payee,
      bankPayee: "",
      amount: check.amount,
      status: check.status,
      isOnHand: false,
      releasedAt: check.releasedAt ?? null,
      priorOnHandCount: check.priorOnHandCount,
    })),
    vouchers: response.vouchers.map((voucher) => ({
      sourceModule: voucher.sourceModule,
      sourceId: voucher.id,
      voucherNo: voucher.voucherNo,
      date: voucher.date,
      payee: voucher.payee,
      particulars: voucher.particulars,
      amount: voucher.amount,
    })),
  };
}

export async function fetchPcfRfDenominations(currencyCode?: string) {
  return currencyDenominationControllerListV1(currencyCode ? { currencyCode } : undefined);
}
