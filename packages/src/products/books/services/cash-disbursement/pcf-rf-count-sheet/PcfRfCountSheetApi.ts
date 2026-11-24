"use client";

import { currencyDenominationControllerListV1 } from "@gr8books/frontend/shared/generated/api/currency-denominations/currency-denominations";
import { partyMaintenanceControllerFindOptionsV1 } from "@gr8books/frontend/shared/generated/api/party-maintenance/party-maintenance";
import {
  pcfRfCountSheetControllerCreateV1,
  pcfRfCountSheetControllerDeleteV1,
  pcfRfCountSheetControllerFindAllV1,
  pcfRfCountSheetControllerFindDuplicatesV1,
  pcfRfCountSheetControllerFindOneV1,
  pcfRfCountSheetControllerFindOutstandingVouchersV1,
  pcfRfCountSheetControllerFindUnreleasedChecksV1,
  pcfRfCountSheetControllerGetCustodianDefaultV1,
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
  PcfRfCountSheetCustodianOption,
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

/** Submitted sheets of the same fund type, custodian and date, for a warning. Saving is never blocked by them. */
export async function fetchPcfRfCountSheetDuplicates(
  fundType: PcfRfCountSheetFundType,
  custodianPartyId: string,
  countDate: string,
  excludeId?: string,
): Promise<PcfRfCountSheetDuplicate[]> {
  const response = await pcfRfCountSheetControllerFindDuplicatesV1({ fundType, custodianPartyId, countDate, ...(excludeId ? { excludeId } : {}) });
  return response.records;
}

/** Next number from the fund type's own sequence (PCCS for petty cash, RFCS for revolving fund). */
export async function fetchPcfRfSuggestedSheetNumber(fundType: PcfRfCountSheetFundType, branchUnitId?: number) {
  return pcfRfCountSheetControllerSuggestSheetNumberV1({ fundType, branchUnitId });
}

/** The employee party linked to the logged-in user, if any. */
export async function fetchPcfRfCustodianDefault(): Promise<PcfRfCountSheetCustodianOption | null> {
  const result = await pcfRfCountSheetControllerGetCustodianDefaultV1();
  return result.partyId ? { value: result.partyId, name: result.partyName ?? "", label: result.partyCode ?? "" } : null;
}

export async function fetchPcfRfCustodianOptions(): Promise<PcfRfCountSheetCustodianOption[]> {
  const response = await partyMaintenanceControllerFindOptionsV1(EmployeePartyType);
  return response.parties.map((party) => ({ value: party.id, name: party.name, label: party.partyCodeNo }));
}

export async function fetchPcfRfUnreleasedChecks(custodianPartyId: string): Promise<{ records: PcfRfCountSheetCheckItem[]; total: number }> {
  const response = await pcfRfCountSheetControllerFindUnreleasedChecksV1({ custodianPartyId });
  return {
    total: response.total,
    records: response.records.map((check) => ({
      dvId: check.dvId,
      dvNo: check.dvNo,
      checkDate: check.date ?? null,
      bankName: check.bankName,
      checkNo: check.checkNo,
      payee: check.payee,
      bankPayee: "",
      amount: check.amount,
    })),
  };
}

export async function fetchPcfRfOutstandingVouchers(
  fundType: PcfRfCountSheetFundType,
  custodianPartyId: string,
): Promise<{ records: PcfRfCountSheetVoucherItem[]; total: number }> {
  const response = await pcfRfCountSheetControllerFindOutstandingVouchersV1({ fundType, custodianPartyId });
  return {
    total: response.total,
    records: response.records.map((voucher) => ({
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
