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
import { pcfRfFundControllerFindAllV1 } from "@gr8books/frontend/shared/generated/api/pcf-rf-fund/pcf-rf-fund";
import type {
  CreatePcfRfCountSheetDto,
  PcfRfCountSheetControllerFindAllV1Params,
  PcfRfCountSheetResponseDto,
  UpdatePcfRfCountSheetStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  createPcfRfCountSheetPayload,
  mapPcfRfCountSheetRecord,
  mapPcfRfFund,
} from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import type {
  PcfRfCountSheetCheckItem,
  PcfRfCountSheetCustodianOption,
  PcfRfCountSheetDuplicate,
  PcfRfCountSheetFormValues,
  PcfRfCountSheetFundType,
  PcfRfCountSheetRecord,
  PcfRfCountSheetSaveStatus,
  PcfRfCountSheetVoucherItem,
  PcfRfFund,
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

export async function savePcfRfCountSheet(values: PcfRfCountSheetFormValues, status: PcfRfCountSheetSaveStatus): Promise<PcfRfCountSheetRecord> {
  const payload: CreatePcfRfCountSheetDto = createPcfRfCountSheetPayload(values, status);
  if (values.id) {
    // The fund type is fixed once the count sheet exists.
    const { fundType: _fundType, ...update } = payload;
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

/** Submitted sheets of the same fund and date, for a warning. Saving is never blocked by them. */
export async function fetchPcfRfCountSheetDuplicates(fundId: string, countDate: string, excludeId?: string): Promise<PcfRfCountSheetDuplicate[]> {
  const response = await pcfRfCountSheetControllerFindDuplicatesV1({ fundId, countDate, ...(excludeId ? { excludeId } : {}) });
  return response.records;
}

/** Active funds of one type, for the count sheet's Fund field. */
export async function fetchPcfRfFundOptions(fundType: PcfRfCountSheetFundType): Promise<PcfRfFund[]> {
  const response = await pcfRfFundControllerFindAllV1({ fundType, isActive: true, limit: 500 });
  return response.records.map(mapPcfRfFund);
}

export async function fetchPcfRfSuggestedSheetNumber(branchUnitId?: number) {
  return pcfRfCountSheetControllerSuggestSheetNumberV1({ branchUnitId });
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
