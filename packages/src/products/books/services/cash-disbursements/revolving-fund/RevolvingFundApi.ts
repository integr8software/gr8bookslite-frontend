"use client";

import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { cleanCopyFromQueryParams } from "@gr8books/frontend/shared/utils/query.util";
import {
  revolvingFundControllerCreateV1,
  revolvingFundControllerFindAllV1,
  revolvingFundControllerFindOneV1,
  revolvingFundControllerRemoveV1,
  revolvingFundControllerUpdateStatusV1,
  revolvingFundControllerReleaseV1,
  revolvingFundControllerUndoReleaseV1,
  revolvingFundControllerUpdatePutV1,
} from "@gr8books/frontend/shared/generated/api/revolving-fund/revolving-fund";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import { RevolvingFundStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import type {
  CreateRevolvingFundDto,
  RevolvingFundDetailDto,
  RevolvingFundListResponseDto,
  RevolvingFundResponseDto,
  UpdateRevolvingFundDto,
  UpdateRevolvingFundStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  RevolvingFundFormValues,
  RevolvingFundItem,
  RevolvingFundRecord,
  RevolvingFundStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { findUniquePurchaseInputVatTaxId } from "@gr8books/frontend/shared/data/tax/TaxData";
import {
  calculateRevolvingFundTotals,
  getRevolvingFundParticularsWithRemarksFallback,
  RevolvingFundCashAccountCode,
  RevolvingFundCashAccountTitle,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";

type AuditUserSnapshot = {
  firstName?: string | null;
  lastName?: string | null;
};

type RevolvingFundResponseExtras = {
  accountTitle?: string | null;
  cashReleased?: number | string | null;
  createdByUser?: AuditUserSnapshot | null;
  disburseAmount?: number | string | null;
  ewtAmount?: number | string | null;
  grossAmount?: number | string | null;
  vatAmount?: number | string | null;
  updatedByUser?: AuditUserSnapshot | null;
};

type RevolvingFundDetailExtras = {
  type?: string | null;
  atcTreatment?: "Inclusive" | "Gross Up" | "None";
};

type RevolvingFundQueryParams = NonNullable<Parameters<typeof revolvingFundControllerFindAllV1>[0]>;
export type RevolvingFundCopyFromCandidate = {
  /** Fund the voucher is paid from; the replenishment takes its fund from it. */
  fundId?: string | null;
  amount: number;
  grossAmount: number;
  ewtAmount: number;
  cashReleased: number;
  availableAmount: number;
  availableGrossAmount: number;
  consumedAmount: number;
  consumedGrossAmount: number;
  currency: string;
  details: Array<{
    date?: string | null;
    disburseAmount: number;
    availableAmount: number;
    availableGrossAmount: number;
    consumedAmount: number;
    consumedGrossAmount: number;
    ewtAmount: number;
    ewtCode?: string | null;
    atcTreatment?: "Inclusive" | "Gross Up" | "None";
    ewtPercent: number;
    grossAmount: number;
    id: string;
    lineNumber: number;
    netAmount: number;
    particulars?: string | null;
    remarks?: string | null;
    responsibilityCenter?: string | null;
    responsibilityCenterCode?: string | null;
    responsibilityCenterId?: string | null;
    supplierCode?: string | null;
    supplierPartyId?: string | null;
    supplierName?: string | null;
    vatAmount: number;
    vatPercent: number;
    vatType?: string | null;
    vatTypeId?: number | null;
    ewtId?: number | null;
    disbursementType?: string | null;
    disbursementTypeId?: string | null;
    disbursementAccountId?: string | null;
  }>;
  disburseAmount: number;
  documentDate: string;
  exchangeRate: number;
  id: string;
  partyCode: string;
  partyId?: string | null;
  partyName: string;
  projectCode?: string | null;
  projectId?: string | null;
  projectName?: string | null;
  remarks?: string | null;
  responsibilityCenter?: string | null;
  responsibilityCenterCode?: string | null;
  responsibilityCenterId?: string | null;
  source: "Revolving Fund";
  sourceNo: string;
  transactionNo: string;
};

export type FetchRevolvingFundListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  partyCode?: string;
  startDate?: string;
  endDate?: string;
  amountFrom?: number;
  amountTo?: number;
  branchUnitId?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

type MappedRevolvingFundListResponse = Omit<RevolvingFundListResponseDto, "items"> & {
  data: RevolvingFundRecord[];
};

export const StatusFromApi: Record<string, RevolvingFundStatus> = {
  DRAFT: RevolvingFundStatuses.Draft,
  FOR_APPROVAL: "For Approval",
  APPROVED: RevolvingFundStatuses.Approved,
  SAVED: RevolvingFundStatuses.Approved,
  POSTED: RevolvingFundStatuses.Approved,
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

export const StatusToApi: Record<RevolvingFundStatus, string> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Approved: "APPROVED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

export function mapRevolvingFundRecordFromDto(dto: RevolvingFundResponseDto): RevolvingFundRecord {
  const dtoExtras = dto as RevolvingFundResponseDto & RevolvingFundResponseExtras;
  const remarks = (dto.remarks ?? "").trim();
  const items: RevolvingFundItem[] = (dto.details ?? []).map((d: RevolvingFundDetailDto & RevolvingFundDetailExtras, index: number) => {
    const disbursementType = d.disbursementType ?? d.type ?? "";
    return {
      id: d.id ? String(d.id) : `item-${index + 1}`,
      disbursementType,
      date: d.itemDate || d.date ? String(d.itemDate || d.date).split("T")[0] : "",
      supplierCode: d.partyCodeSnapshot ?? d.supplierCode ?? "",
      partyId: d.partyId ?? "",
      supplierName: d.partyNameSnapshot ?? d.supplierName ?? "",
      particulars: getRevolvingFundParticularsWithRemarksFallback(d.particulars, remarks),
      // The entered Amount is stored as the grossed-up amount under Gross Up; recover it from the net payable.
      amount: String((d.atcTreatment === "Gross Up" ? d.netPayableAmount ?? d.grossAmount : d.grossAmount) ?? 0),
      netAmount: String(d.netOfVatAmount ?? 0),
      vatPercent: String(d.vatPercent ?? 0),
      vatAmount: String(d.vatAmount ?? 0),
      vatTypeId: d.vatTypeId == null ? "" : String(d.vatTypeId),
      ewtCode: d.atcCode ?? "",
      atcTreatment: d.atcTreatment ?? (d.atcCode ? "Inclusive" : "None"),
      ewtTaxId: d.atcId == null ? "" : String(d.atcId),
      ewtPercent: String(d.atcRate ?? 0),
      ewtAmount: String(d.atcAmount ?? 0),
      disburseAmount: String(d.netPayableAmount ?? d.grossAmount ?? 0),
      type: disbursementType,
      disbursementTypeId: d.disbursementTypeId ?? "",
      vatType: d.vatType ?? "",
      grossAmount: String(d.grossAmount ?? 0),
      responsibilityCenterCode: d.responsibilityCenterCodeSnapshot ?? "",
      responsibilityCenterName: d.responsibilityCenterSnapshot ?? "",
    };
  });

  const formValues: RevolvingFundFormValues = {
    fundId: dto.fundId ?? "",
    fundCode: dto.fundCode ?? "",
    fundName: dto.fundName ?? "",
    custodianName: dto.custodianName ?? "",
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    status: StatusFromApi[dto.status] ?? RevolvingFundStatuses.Draft,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyId: dto.partyId ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? "",
    projectId: dto.projectId ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    accountCode: RevolvingFundCashAccountCode,
    accountTitle: dtoExtras.accountTitle || RevolvingFundCashAccountTitle,
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    remarks,
    items,
    attachments: [],
  };

  const createdUser = dtoExtras.createdByUser;
  const updatedUser = dtoExtras.updatedByUser;
  const totals = calculateRevolvingFundTotals(items);

  return {
    id: dto.id,
    fundId: dto.fundId ?? "",
    fundCode: dto.fundCode ?? "",
    fundName: dto.fundName ?? "",
    custodianName: dto.custodianName ?? "",
    releasedAt: dto.releasedAt ?? null,
    openingSource: dto.openingSource ?? null,
    fundAccountingMethod: dto.fundAccountingMethod ?? null,
    releaseJournal: dto.releaseJournal ?? null,
    externalReferenceNo: dto.externalReferenceNo ?? null,
    closedAt: dto.closedAt ?? null,
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    accountCode: RevolvingFundCashAccountCode,
    accountTitle: dtoExtras.accountTitle || RevolvingFundCashAccountTitle,
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    grossAmount: Number(dtoExtras.grossAmount ?? totals.grossAmount),
    vatAmount: Number(dtoExtras.vatAmount ?? totals.vatAmount),
    ewtAmount: Number(dtoExtras.ewtAmount ?? totals.ewtAmount),
    cashReleased: Number(dtoExtras.cashReleased ?? totals.disburseAmount),
    amount: totals.disburseAmount || (typeof dto.amount === "number" ? dto.amount : Number(dto.amount ?? 0)),
    disburseAmount: totals.disburseAmount || Number(dtoExtras.disburseAmount ?? dto.amount ?? 0),
    remarks,
    status: StatusFromApi[dto.status] ?? RevolvingFundStatuses.Draft,
    createdBy: createdUser ? `${createdUser.firstName ?? ""} ${createdUser.lastName ?? ""}`.trim() : "",
    createdAt: dto.createdAt,
    updatedBy: updatedUser ? `${updatedUser.firstName ?? ""} ${updatedUser.lastName ?? ""}`.trim() : "",
    updatedAt: dto.updatedAt,
    formValues,
  };
}

export function mapRevolvingFundFormValuesToCreateDto(values: RevolvingFundFormValues, taxCodes: AlphanumericTaxCode[] = []): CreateRevolvingFundDto {
  const remarks = values.remarks.trim();
  const items =
    values.status === RevolvingFundStatuses.Draft ? (values.items ?? []).filter(isRevolvingFundItemPopulated) : (values.items ?? []);
  const details = items.map((item, index) => ({
    lineNumber: index + 1,
    itemDate: item.date || undefined,
    supplierCode: item.supplierCode,
    partyId: item.partyId || undefined,
    supplierName: item.supplierName,
    particulars: getRevolvingFundParticularsWithRemarksFallback(item.particulars, remarks),
    responsibilityCenterCode: item.responsibilityCenterCode,
    responsibilityCenter: item.responsibilityCenterName,
    grossAmount: parseMoneyNumberInput(item.grossAmount || item.amount),
    vatTypeId: item.vatTypeId ? Number(item.vatTypeId) : Number(findUniquePurchaseInputVatTaxId(taxCodes, item.vatType)) || undefined,
    vatType: item.vatType,
    vatPercent: parseMoneyNumberInput(item.vatPercent),
    vatAmount: parseMoneyNumberInput(item.vatAmount),
    netOfVatAmount: parseMoneyNumberInput(item.netAmount),
    atcId: item.ewtTaxId ? Number(item.ewtTaxId) : findUniqueRevolvingFundAtcTaxId(taxCodes, item.ewtCode),
    atcCode: item.ewtCode,
    atcTreatment: item.atcTreatment ?? (item.ewtCode ? "Inclusive" : "None"),
    atcRate: parseMoneyNumberInput(item.ewtPercent),
    atcAmount: parseMoneyNumberInput(item.ewtAmount),
    netPayableAmount: parseMoneyNumberInput(item.disburseAmount),
    disbursementType: item.disbursementType || item.disbursementType || item.type || undefined,
    disbursementTypeId: item.disbursementTypeId || undefined,
  }));

  const cashReleased = details.reduce((sum, d) => sum + (d.netPayableAmount || 0), 0);

  return {
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    partyCode: values.partyCode,
    partyId: values.partyId || undefined,
    partyName: values.partyName,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    projectId: values.projectId || undefined,
    fundId: values.fundId || undefined,
    currencyCode: values.currency || "PHP",
    exchangeRate: parseMoneyNumberInput(values.exchangeRate) || 1.0,
    amount: cashReleased,
    remarks,
    status: (values.status && values.status !== "Open"
      ? StatusToApi[values.status as RevolvingFundStatus]
      : "DRAFT") as CreateRevolvingFundDto["status"],
    details,
  };
}

function isRevolvingFundItemPopulated(item: RevolvingFundItem) {
  return Boolean(
    item.disbursementType?.trim() ||
    item.supplierCode.trim() ||
    item.supplierName.trim() ||
    item.particulars.trim() ||
    item.amount.trim() ||
    item.grossAmount.trim() ||
    item.disburseAmount.trim(),
  );
}

export function mapRevolvingFundFormValuesToUpdateDto(values: RevolvingFundFormValues, taxCodes: AlphanumericTaxCode[] = []): UpdateRevolvingFundDto {
  return mapRevolvingFundFormValuesToCreateDto(values, taxCodes) as UpdateRevolvingFundDto;
}

function findUniqueRevolvingFundAtcTaxId(taxCodes: AlphanumericTaxCode[], code: string): number | undefined {
  const normalizedCode = code.trim().toUpperCase();
  if (!normalizedCode) return undefined;
  const matches = taxCodes.filter((tax) =>
    ["EWT", "CWT", "FWT", "WVAT"].includes(tax.taxType.toUpperCase()) &&
    [tax.taxCode, tax.officialAtcCode, tax.atc].some((value) => value?.trim().toUpperCase() === normalizedCode),
  );
  return matches.length === 1 ? Number(matches[0].id) : undefined;
}

export async function fetchRevolvingFundList(params?: FetchRevolvingFundListParams): Promise<MappedRevolvingFundListResponse> {
  const queryParams: RevolvingFundQueryParams = {
    page: params?.page,
    limit: params?.limit,
    search: params?.search,
    partyCode: params?.partyCode,
    startDate: params?.startDate,
    endDate: params?.endDate,
    amountFrom: params?.amountFrom,
    amountTo: params?.amountTo,
    branchUnitId: params?.branchUnitId,
    sortBy: params?.sortBy,
    sortOrder: params?.sortOrder,
  };

  if (params?.status && params.status !== "all" && params.status !== "All") {
    queryParams.status = (StatusToApi[params.status as RevolvingFundStatus] ?? params.status) as RevolvingFundQueryParams["status"];
  }

  const response = (await revolvingFundControllerFindAllV1(queryParams)) as RevolvingFundListResponseDto;
  return {
    data: (response?.items ?? []).map(mapRevolvingFundRecordFromDto),
    meta: response?.meta ?? { page: 1, limit: 50, total: 0, totalPages: 1 },
  };
}

export async function fetchRevolvingFundCopyFromCandidates(params?: {
  branchUnitId?: number | null;
  limit?: number;
  page?: number;
  partyCode?: string | null;
  fundId?: string;
  search?: string;
}) {
  const response = await ApiClient.get<{ records: RevolvingFundCopyFromCandidate[] }>(
    "/cash-disbursements/revolving-fund/copy-from/candidates",
    {
      params: cleanCopyFromQueryParams({
        branchUnitId: params?.branchUnitId,
        limit: params?.limit ?? 100,
        page: params?.page ?? 1,
        partyCode: params?.partyCode,
        fundId: params?.fundId,
        search: params?.search,
      }),
    },
  );

  return response.data.records;
}

export async function fetchRevolvingFundById(id: string): Promise<RevolvingFundRecord> {
  const response = (await revolvingFundControllerFindOneV1(id)) as RevolvingFundResponseDto;
  return mapRevolvingFundRecordFromDto(response);
}

export type RevolvingFundAuditEvent = {
  id: string;
  label: string;
  actor: string;
  createdAt: string;
  remarks?: string;
};

export async function fetchRevolvingFundAuditTrail(id: string): Promise<RevolvingFundAuditEvent[]> {
  const response = await ApiClient.get<RevolvingFundAuditEvent[]>(`/cash-disbursements/revolving-fund/${id}/audit-trail`);
  return response.data;
}

export async function fetchNextRevolvingFundNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumberPreview("RF", branchUnitId);
}

export async function createRevolvingFundApi(values: RevolvingFundFormValues, taxCodes: AlphanumericTaxCode[] = []): Promise<RevolvingFundRecord> {
  const payload = mapRevolvingFundFormValuesToCreateDto(values, taxCodes);
  const response = (await revolvingFundControllerCreateV1(payload)) as RevolvingFundResponseDto;
  return mapRevolvingFundRecordFromDto(response);
}

export async function updateRevolvingFundApi(id: string, values: RevolvingFundFormValues, taxCodes: AlphanumericTaxCode[] = []): Promise<RevolvingFundRecord> {
  const payload = mapRevolvingFundFormValuesToUpdateDto(values, taxCodes);
  const response = (await revolvingFundControllerUpdatePutV1(id, payload)) as RevolvingFundResponseDto;
  return mapRevolvingFundRecordFromDto(response);
}

export async function updateRevolvingFundStatusApi(
  id: string,
  status: RevolvingFundStatus,
  reason?: string,
): Promise<RevolvingFundRecord> {
  const apiStatus = StatusToApi[status] as UpdateRevolvingFundStatusDtoStatus;
  const response = (await revolvingFundControllerUpdateStatusV1(id, { status: apiStatus, reason })) as RevolvingFundResponseDto;
  return mapRevolvingFundRecordFromDto(response);
}

/** Release Cash: the custodian hands out the cash of an approved voucher. `releasedAt` is an ISO date-time (default now). */
export async function releaseRevolvingFundCashApi(id: string, releasedAt?: string): Promise<RevolvingFundRecord> {
  const response = (await revolvingFundControllerReleaseV1(id, releasedAt ? { releasedAt } : {})) as RevolvingFundResponseDto;
  return mapRevolvingFundRecordFromDto(response);
}

/** Undoes a Release Cash entered by mistake (blocked once the voucher is in a replenishment). */
export async function undoRevolvingFundCashReleaseApi(id: string, reason: string): Promise<RevolvingFundRecord> {
  const response = (await revolvingFundControllerUndoReleaseV1(id, { reason })) as RevolvingFundResponseDto;
  return mapRevolvingFundRecordFromDto(response);
}

export async function deleteRevolvingFundApi(id: string): Promise<{ success: boolean; message: string }> {
  await revolvingFundControllerRemoveV1(id);
  return { success: true, message: "Deleted successfully" };
}
