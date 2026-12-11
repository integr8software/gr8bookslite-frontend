"use client";

import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { cleanCopyFromQueryParams } from "@gr8books/frontend/shared/utils/query.util";
import {
  pettyCashVoucherControllerCreateV1,
  pettyCashVoucherControllerFindAllV1,
  pettyCashVoucherControllerFindOneV1,
  pettyCashVoucherControllerRemoveV1,
  pettyCashVoucherControllerUpdateStatusV1,
  pettyCashVoucherControllerReleaseV1,
  pettyCashVoucherControllerUndoReleaseV1,
  pettyCashVoucherControllerUpdatePutV1,
} from "@gr8books/frontend/shared/generated/api/petty-cash-voucher/petty-cash-voucher";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import { PettyCashVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  CreatePettyCashVoucherDto,
  PettyCashVoucherDetailDto,
  PettyCashVoucherListResponseDto,
  PettyCashVoucherResponseDto,
  UpdatePettyCashVoucherDto,
  UpdatePettyCashVoucherStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  PettyCashVoucherFormValues,
  PettyCashVoucherItem,
  PettyCashVoucherRecord,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  calculatePettyCashVoucherTotals,
  getPettyCashVoucherParticularsWithRemarksFallback,
  PettyCashVoucherCashAccountCode,
  PettyCashVoucherCashAccountTitle,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";

type AuditUserSnapshot = {
  firstName?: string | null;
  lastName?: string | null;
};

type PettyCashVoucherResponseExtras = {
  accountTitle?: string | null;
  cashReleased?: number | string | null;
  createdByUser?: AuditUserSnapshot | null;
  disburseAmount?: number | string | null;
  atcAmount?: number | string | null;
  grossAmount?: number | string | null;
  vatAmount?: number | string | null;
  updatedByUser?: AuditUserSnapshot | null;
};

type PettyCashVoucherDetailExtras = {
  type?: string | null;
  requestForPaymentId?: string | null;
  requestForPaymentDetailId?: string | null;
  accountsPayableVoucherId?: string | null;
  accountsPayableVoucherDetailId?: string | null;
};

type PettyCashVoucherQueryParams = NonNullable<Parameters<typeof pettyCashVoucherControllerFindAllV1>[0]>;
export type PettyCashVoucherCopyFromCandidate = {
  grossAmount: number;
  atcAmount: number;
  availableAmount: number;
  availableGrossAmount: number;
  currency: string;
  details: Array<{
    date?: string | null;
    disburseAmount: number;
    availableAmount: number;
    availableGrossAmount: number;
    atcAmount: number;
    atcCode?: string | null;
    atcTreatment?: "Inclusive" | "Gross Up" | "None";
    atcId?: number | null;
    atcPercent: number;
    grossAmount: number;
    id: string;
    lineNumber: number;
    netAmount: number;
    particulars?: string | null;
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
    disbursementType?: string | null;
    disbursementTypeId?: string | null;
    disbursementAccountId?: string | null;
  }>;
  documentDate: string;
  exchangeRate: number;
  fundId?: string | null;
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
  transactionNo: string;
};

type PettyCashVoucherCopyFromSource = Omit<PettyCashVoucherCopyFromCandidate, "grossAmount" | "atcAmount" | "availableAmount" | "availableGrossAmount" | "details"> & {
  details: Array<
    Omit<
      PettyCashVoucherCopyFromCandidate["details"][number],
      "availableAmount" | "availableGrossAmount" | "disburseAmount" | "atcAmount" | "atcCode" | "atcPercent" | "netAmount" | "disbursementTypeId"
    > & {
      atcAmount: number;
      atcCode?: string | null;
      atcId?: number | null;
      atcRate: number;
      disbursementTypeId?: string | null;
      netOfVatAmount: number;
      netPayableAmount: number;
    }
  >;
};

export type FetchPettyCashVoucherListParams = {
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

export type PettyCashVoucherAuditEvent = {
  action: string;
  label: string;
  referenceNo: string;
  actor: string;
  createdAt: string;
  remarks: string;
};

type MappedPettyCashVoucherListResponse = Omit<PettyCashVoucherListResponseDto, "items"> & {
  data: PettyCashVoucherRecord[];
};

export const StatusFromApi: Record<string, PettyCashVoucherStatus> = {
  DRAFT: PettyCashVoucherStatuses.Draft,
  FOR_APPROVAL: "For Approval",
  APPROVED: PettyCashVoucherStatuses.Approved,
  SAVED: PettyCashVoucherStatuses.Approved,
  POSTED: PettyCashVoucherStatuses.Approved,
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

export const StatusToApi: Record<PettyCashVoucherStatus, string> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Approved: "APPROVED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

export function mapPettyCashVoucherRecordFromDto(dto: PettyCashVoucherResponseDto): PettyCashVoucherRecord {
  const dtoExtras = dto as PettyCashVoucherResponseDto & PettyCashVoucherResponseExtras;
  const remarks = (dto.remarks ?? "").trim();
  const items: PettyCashVoucherItem[] = (dto.details ?? []).map((d: PettyCashVoucherDetailDto & PettyCashVoucherDetailExtras, index: number) => {
    const disbursementType = d.disbursementType ?? d.disbursementTypeSnapshot ?? d.type ?? "";
    return {
      id: d.id ? String(d.id) : `item-${index + 1}`,
      requestForPaymentId: d.requestForPaymentId ?? undefined,
      requestForPaymentDetailId: d.requestForPaymentDetailId ?? undefined,
      accountsPayableVoucherId: d.accountsPayableVoucherId ?? undefined,
      accountsPayableVoucherDetailId: d.accountsPayableVoucherDetailId ?? undefined,
      partyId: d.partyId ?? "",
      disbursementType,
      disbursementTypeId: d.disbursementTypeId ?? "",
      accountCode: d.accountCodeSnapshot ?? "",
      accountTitle: d.accountTitleSnapshot ?? "",
      date: d.itemDate || d.date ? String(d.itemDate || d.date).split("T")[0] : "",
      supplierCode: d.partyCodeSnapshot ?? "",
      supplierName: d.partyNameSnapshot ?? "",
      particulars: getPettyCashVoucherParticularsWithRemarksFallback(d.particulars, remarks),
      remarks: "",
      amount: String(d.atcTreatment === "Gross Up" ? d.netPayableAmount ?? d.grossAmount ?? 0 : d.grossAmount ?? 0),
      netAmount: String(d.netOfVatAmount ?? 0),
      vatPercent: String(d.vatPercent ?? 0),
      vatAmount: String(d.vatAmount ?? 0),
      vatTypeId: d.vatTypeId == null ? "" : String(d.vatTypeId),
      atcCode: d.atcCode ?? "",
      atcTreatment: (d.atcTreatment as PettyCashVoucherItem["atcTreatment"]) ?? "None",
      atcTaxId: d.atcId == null ? "" : String(d.atcId),
      atcPercent: String(d.atcRate ?? 0),
      atcAmount: String(d.atcAmount ?? 0),
      disburseAmount: String(d.netPayableAmount ?? d.grossAmount ?? 0),
      type: disbursementType,
      vatType: d.vatType ?? "",
      grossAmount: String(d.grossAmount ?? 0),
      responsibilityCenterCode: d.responsibilityCenterCodeSnapshot ?? "",
      responsibilityCenterName: d.responsibilityCenterSnapshot ?? "",
    };
  });

  const formValues: PettyCashVoucherFormValues = {
    fundId: dto.fundId ?? "",
    fundCode: dto.fundCode ?? "",
    fundName: dto.fundName ?? "",
    custodianName: dto.custodianName ?? "",
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    status: StatusFromApi[dto.status] ?? PettyCashVoucherStatuses.Draft,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    projectId: dto.projectId ?? "",
    accountCode: PettyCashVoucherCashAccountCode,
    accountTitle: dtoExtras.accountTitle || PettyCashVoucherCashAccountTitle,
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    remarks,
    items,
    attachments: [],
  };

  const createdUser = dtoExtras.createdByUser;
  const updatedUser = dtoExtras.updatedByUser;
  const totals = calculatePettyCashVoucherTotals(items);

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
    branchUnitId: dto.branchUnitId,
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    partyId: dto.partyId ?? "",
    accountCode: PettyCashVoucherCashAccountCode,
    accountTitle: dtoExtras.accountTitle || PettyCashVoucherCashAccountTitle,
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    grossAmount: Number(dtoExtras.grossAmount ?? totals.grossAmount),
    vatAmount: Number(dtoExtras.vatAmount ?? totals.vatAmount),
    atcAmount: Number(dtoExtras.atcAmount ?? totals.atcAmount),
    cashReleased: Number(dtoExtras.cashReleased ?? totals.disburseAmount),
    amount: totals.disburseAmount || (typeof dto.amount === "number" ? dto.amount : Number(dto.amount ?? 0)),
    disburseAmount: totals.disburseAmount || Number(dtoExtras.disburseAmount ?? dto.amount ?? 0),
    remarks,
    status: StatusFromApi[dto.status] ?? PettyCashVoucherStatuses.Draft,
    createdBy: createdUser ? `${createdUser.firstName ?? ""} ${createdUser.lastName ?? ""}`.trim() : "",
    createdAt: dto.createdAt,
    updatedBy: updatedUser ? `${updatedUser.firstName ?? ""} ${updatedUser.lastName ?? ""}`.trim() : "",
    updatedAt: dto.updatedAt,
    formValues,
  };
}

export function mapPettyCashVoucherFormValuesToCreateDto(
  values: PettyCashVoucherFormValues,
  taxCodes: AlphanumericTaxCode[] = [],
): CreatePettyCashVoucherDto {
  const remarks = values.remarks.trim();
  const items =
    values.status === PettyCashVoucherStatuses.Draft ? (values.items ?? []).filter(isPettyCashVoucherItemPopulated) : (values.items ?? []);
  const details = items.map((item, index) => ({
    lineNumber: index + 1,
    partyId: item.partyId || undefined,
    requestForPaymentId: item.requestForPaymentId || undefined,
    requestForPaymentDetailId: item.requestForPaymentDetailId || undefined,
    accountsPayableVoucherId: item.accountsPayableVoucherId || undefined,
    accountsPayableVoucherDetailId: item.accountsPayableVoucherDetailId || undefined,
    itemDate: item.date || undefined,
    supplierCode: item.supplierCode,
    supplierName: item.supplierName,
    particulars: getPettyCashVoucherParticularsWithRemarksFallback(item.particulars, remarks),
    responsibilityCenterCode: item.responsibilityCenterCode,
    responsibilityCenter: item.responsibilityCenterName,
    grossAmount: parseMoneyNumberInput(item.grossAmount || item.amount),
    vatTypeId: item.vatTypeId ? Number(item.vatTypeId) : findPettyCashVoucherVatTaxId(item.vatType, taxCodes),
    vatType: item.vatType,
    vatPercent: parseMoneyNumberInput(item.vatPercent),
    vatAmount: parseMoneyNumberInput(item.vatAmount),
    netOfVatAmount: parseMoneyNumberInput(item.netAmount),
    atcId: item.atcTaxId ? Number(item.atcTaxId) : findPettyCashVoucherAtcTaxId(item.atcCode, taxCodes),
    atcCode: item.atcCode,
    atcTreatment: item.atcTreatment ?? "None",
    atcRate: parseMoneyNumberInput(item.atcPercent),
    atcAmount: parseMoneyNumberInput(item.atcAmount),
    netPayableAmount: parseMoneyNumberInput(item.disburseAmount),
    disbursementType: item.disbursementType || item.disbursementType || item.type || undefined,
    disbursementTypeId: item.disbursementTypeId || undefined,
    disbursementTypeSnapshot: item.disbursementType || item.disbursementType || item.type || undefined,
  }));

  const cashReleased = details.reduce((sum, d) => sum + (d.netPayableAmount || 0), 0);

  return {
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    partyCode: values.partyCode,
    partyName: values.partyName,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    projectCode: values.projectCode,
    projectName: values.projectName,
    projectId: values.projectId || undefined,
    fundId: values.fundId || undefined,
    currencyCode: values.currency || "PHP",
    exchangeRate: parseMoneyNumberInput(values.exchangeRate) || 1.0,
    amount: cashReleased,
    remarks,
    status: (values.status && values.status !== "Open"
      ? StatusToApi[values.status as PettyCashVoucherStatus]
      : "DRAFT") as CreatePettyCashVoucherDto["status"],
    details,
  };
}

function isPettyCashVoucherItemPopulated(item: PettyCashVoucherItem) {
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

export function mapPettyCashVoucherFormValuesToUpdateDto(
  values: PettyCashVoucherFormValues,
  taxCodes: AlphanumericTaxCode[] = [],
): UpdatePettyCashVoucherDto {
  return mapPettyCashVoucherFormValuesToCreateDto(values, taxCodes) as UpdatePettyCashVoucherDto;
}

export async function fetchPettyCashVoucherList(params?: FetchPettyCashVoucherListParams): Promise<MappedPettyCashVoucherListResponse> {
  const queryParams: PettyCashVoucherQueryParams = {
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
    queryParams.status = (StatusToApi[params.status as PettyCashVoucherStatus] ?? params.status) as PettyCashVoucherQueryParams["status"];
  }

  const response = (await pettyCashVoucherControllerFindAllV1(queryParams)) as PettyCashVoucherListResponseDto;
  return {
    data: (response?.items ?? []).map(mapPettyCashVoucherRecordFromDto),
    meta: response?.meta ?? { page: 1, limit: 50, total: 0, totalPages: 1 },
  };
}

export async function fetchPettyCashVoucherCopyFromCandidates(params?: {
  branchUnitId?: number | null;
  limit?: number;
  page?: number;
  partyCode?: string | null;
  fundId?: string;
  search?: string;
  sourceId?: string;
}) {
  const response = await ApiClient.get<{
    records: PettyCashVoucherCopyFromSource[];
    consumedDetails: Array<{ pettyCashNo: string; supplierCode?: string | null; supplierName?: string | null; grossAmount: number; netPayableAmount: number }>;
  }>(
    "/cash-disbursements/petty-cash-voucher/copy-from/candidates",
    {
      params: cleanCopyFromQueryParams({
        branchUnitId: params?.branchUnitId,
        limit: params?.limit ?? 100,
        page: params?.page ?? 1,
        partyCode: params?.partyCode,
        fundId: params?.fundId,
        search: params?.search,
        sourceId: params?.sourceId,
      }),
    },
  );

  const { records, consumedDetails } = response.data;
  const rounded = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
  const normalize = (value?: string | null) => (value ?? "").trim().toLowerCase();
  const candidates = records.map((record) => {
    const sourceReferences = new Set([record.id, record.transactionNo, `PCV:${record.transactionNo}`]);
    const remaining = new Map<string, { gross: number; disburse: number }>();
    for (const consumed of consumedDetails) {
      if (!sourceReferences.has(consumed.pettyCashNo)) continue;
      const key = `${normalize(consumed.supplierCode)}:${normalize(consumed.supplierName)}`;
      const current = remaining.get(key) ?? { gross: 0, disburse: 0 };
      remaining.set(key, { gross: current.gross + consumed.grossAmount, disburse: current.disburse + consumed.netPayableAmount });
    }
    const allDetails = record.details.map((detail) => {
      const key = `${normalize(detail.supplierCode)}:${normalize(detail.supplierName)}`;
      const used = remaining.get(key) ?? { gross: 0, disburse: 0 };
      const consumedGrossAmount = rounded(Math.min(Number(detail.grossAmount), used.gross));
      const consumedAmount = rounded(Math.min(Number(detail.netPayableAmount), used.disburse));
      used.gross = rounded(used.gross - consumedGrossAmount);
      used.disburse = rounded(used.disburse - consumedAmount);
      remaining.set(key, used);
      return {
        ...detail,
        disburseAmount: detail.netPayableAmount,
        atcAmount: detail.atcAmount,
        atcCode: detail.atcCode,
        atcId: detail.atcId,
        atcPercent: detail.atcRate,
        disbursementTypeId: detail.disbursementTypeId,
        netAmount: detail.netOfVatAmount,
        availableGrossAmount: rounded(Number(detail.grossAmount) - consumedGrossAmount),
        availableAmount: rounded(Number(detail.netPayableAmount) - consumedAmount),
      };
    });
    const details = allDetails.filter((detail) => detail.availableGrossAmount > 0 && detail.availableAmount > 0);
    return {
      ...record,
      grossAmount: rounded(record.details.reduce((sum, detail) => sum + Number(detail.grossAmount), 0)),
      atcAmount: rounded(record.details.reduce((sum, detail) => sum + Number(detail.atcAmount || 0), 0)),
      availableAmount: rounded(details.reduce((sum, detail) => sum + detail.availableAmount, 0)),
      availableGrossAmount: rounded(details.reduce((sum, detail) => sum + detail.availableGrossAmount, 0)),
      details,
    };
  });
  return candidates.filter((record) => record.availableGrossAmount > 0 && record.availableAmount > 0 && record.details.length > 0);
}

export async function fetchPettyCashVoucherById(id: string): Promise<PettyCashVoucherRecord> {
  const response = (await pettyCashVoucherControllerFindOneV1(id)) as PettyCashVoucherResponseDto;
  return mapPettyCashVoucherRecordFromDto(response);
}

export async function fetchPettyCashVoucherAuditTrail(id: string): Promise<PettyCashVoucherAuditEvent[]> {
  const response = await ApiClient.get<PettyCashVoucherAuditEvent[]>(`/cash-disbursements/petty-cash-voucher/${id}/audit-trail`);
  return response.data;
}

export async function fetchNextPettyCashVoucherNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumberPreview("PCV", branchUnitId);
}

export async function createPettyCashVoucherApi(values: PettyCashVoucherFormValues, taxCodes: AlphanumericTaxCode[] = []): Promise<PettyCashVoucherRecord> {
  const payload = mapPettyCashVoucherFormValuesToCreateDto(values, taxCodes);
  const response = (await pettyCashVoucherControllerCreateV1(payload)) as PettyCashVoucherResponseDto;
  return mapPettyCashVoucherRecordFromDto(response);
}

export async function updatePettyCashVoucherApi(
  id: string,
  values: PettyCashVoucherFormValues,
  taxCodes: AlphanumericTaxCode[] = [],
): Promise<PettyCashVoucherRecord> {
  const payload = mapPettyCashVoucherFormValuesToUpdateDto(values, taxCodes);
  const response = (await pettyCashVoucherControllerUpdatePutV1(id, payload)) as PettyCashVoucherResponseDto;
  return mapPettyCashVoucherRecordFromDto(response);
}

export async function updatePettyCashVoucherStatusApi(
  id: string,
  status: PettyCashVoucherStatus,
  reason?: string,
): Promise<PettyCashVoucherRecord> {
  const apiStatus = StatusToApi[status] as UpdatePettyCashVoucherStatusDtoStatus;
  const response = (await pettyCashVoucherControllerUpdateStatusV1(id, { status: apiStatus, reason })) as PettyCashVoucherResponseDto;
  return mapPettyCashVoucherRecordFromDto(response);
}

/** Release Cash: the custodian hands out the cash of an approved voucher. `releasedAt` is an ISO date-time (default now). */
export async function releasePettyCashVoucherCashApi(id: string, releasedAt?: string): Promise<PettyCashVoucherRecord> {
  const response = (await pettyCashVoucherControllerReleaseV1(id, releasedAt ? { releasedAt } : {})) as PettyCashVoucherResponseDto;
  return mapPettyCashVoucherRecordFromDto(response);
}

/** Undoes a Release Cash entered by mistake (blocked once the voucher is in a replenishment). */
export async function undoPettyCashVoucherCashReleaseApi(id: string, reason: string): Promise<PettyCashVoucherRecord> {
  const response = (await pettyCashVoucherControllerUndoReleaseV1(id, { reason })) as PettyCashVoucherResponseDto;
  return mapPettyCashVoucherRecordFromDto(response);
}

export async function deletePettyCashVoucherApi(id: string): Promise<{ success: boolean; message: string }> {
  await pettyCashVoucherControllerRemoveV1(id);
  return { success: true, message: "Deleted successfully" };
}

function findPettyCashVoucherVatTaxId(vatType: string, taxCodes: AlphanumericTaxCode[]) {
  const match = taxCodes.find((taxCode) => {
    const transactionType = taxCode.transactionType.trim().toLowerCase();
    return (
      taxCode.taxCode === vatType &&
      taxCode.taxType.toUpperCase() === "INPUT VAT" &&
      (!transactionType ||
        transactionType === "purchases" ||
        transactionType.includes("purchase") ||
        transactionType.includes("disbursement"))
    );
  });
  return match ? Number(match.id) : undefined;
}

function findPettyCashVoucherAtcTaxId(atcCode: string, taxCodes: AlphanumericTaxCode[]) {
  const match = taxCodes.find((taxCode) => {
    const taxType = taxCode.taxType.toUpperCase();
    const transactionType = taxCode.transactionType.trim().toLowerCase();
    return (
      (taxCode.officialAtcCode || taxCode.taxCode) === atcCode &&
      (taxType === "EWT") &&
      (!transactionType ||
        transactionType === "purchases" ||
        transactionType.includes("purchase") ||
        transactionType.includes("disbursement"))
    );
  });
  return match ? Number(match.id) : undefined;
}
