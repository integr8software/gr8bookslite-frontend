"use client";

import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import { cleanCopyFromQueryParams } from "@/app/src/utils/query.util";
import {
  pettyCashReplenishmentControllerCreateV1,
  pettyCashReplenishmentControllerFindAllV1,
  pettyCashReplenishmentControllerFindOneV1,
  pettyCashReplenishmentControllerRemoveV1,
  pettyCashReplenishmentControllerSuggestTransactionNumberV1,
  pettyCashReplenishmentControllerUpdateStatusV1,
  pettyCashReplenishmentControllerUpdateV1,
} from "@/app/src/generated/api/petty-cash-replenishment/petty-cash-replenishment";
import { fetchTransactionNumber } from "@/app/src/services/shared/transaction-number/TransactionNumberApi";
import { PettyCashReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  CreatePettyCashReplenishmentDto,
  PettyCashReplenishmentListResponseDto,
  PettyCashReplenishmentResponseDto,
  UpdatePettyCashReplenishmentDto,
  UpdatePettyCashReplenishmentStatusDtoStatus,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import type {
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentFormValues,
  PettyCashReplenishmentRecord,
  PettyCashReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import {
  calculatePettyCashReplenishmentTotals,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  normalizePettyCashReplenishmentCashAccountTitle,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";

type AuditUserSnapshot = {
  firstName?: string | null;
  lastName?: string | null;
};

type PettyCashReplenishmentResponseExtras = {
  createdByUser?: AuditUserSnapshot | null;
  disburseAmount?: number | string | null;
  updatedByUser?: AuditUserSnapshot | null;
};

type PettyCashReplenishmentQueryParams = NonNullable<Parameters<typeof pettyCashReplenishmentControllerFindAllV1>[0]>;
export type PettyCashReplenishmentCopyFromCandidate = {
  amount: number;
  availableAmount: number;
  availableGrossAmount: number;
  consumedAmount: number;
  consumedGrossAmount: number;
  creditAccountCode: string;
  creditAccountId?: string | null;
  creditAccountTitle: string;
  currency: string;
  details: Array<{
    amount: number;
    disburseAmount: number;
    disbursementType?: string | null;
    ewtAmount: number;
    ewtCode?: string | null;
    ewtPercent: number;
    id: string;
    lineNumber: number;
    netAmount: number;
    particulars?: string | null;
    pettyCashDate?: string | null;
    pettyCashNo?: string | null;
    responsibilityCenter?: string | null;
    responsibilityCenterId?: string | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    vatAmount: number;
    vatPercent: number;
    vatType?: string | null;
  }>;
  documentDate: string;
  exchangeRate: number;
  id: string;
  partyCode: string;
  partyId?: string | null;
  partyName: string;
  projectCode?: string | null;
  projectName?: string | null;
  remarks?: string | null;
  source: "Petty Cash Replenishment";
  sourceNo: string;
  transactionNo: string;
};

export type FetchPettyCashReplenishmentListParams = {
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

type MappedPettyCashReplenishmentListResponse = Omit<PettyCashReplenishmentListResponseDto, "items"> & {
  data: PettyCashReplenishmentRecord[];
};

export const StatusFromApi: Record<string, PettyCashReplenishmentStatus> = {
  DRAFT: PettyCashReplenishmentStatuses.Draft,
  FOR_APPROVAL: "For Approval",
  APPROVED: PettyCashReplenishmentStatuses.Saved,
  POSTED: PettyCashReplenishmentStatuses.Saved,
  SAVED: PettyCashReplenishmentStatuses.Saved,
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

export const StatusToApi: Record<PettyCashReplenishmentStatus, string> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Saved: "SAVED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

export function mapPettyCashReplenishmentRecordFromDto(dto: PettyCashReplenishmentResponseDto): PettyCashReplenishmentRecord {
  const dtoExtras = dto as PettyCashReplenishmentResponseDto & PettyCashReplenishmentResponseExtras;
  const remarks = (dto.remarks ?? "").trim();
  const entries: PettyCashReplenishmentEntry[] = (dto.details ?? []).map((d, index) => ({
    id: d.id ? String(d.id) : `entry-${index + 1}`,
    pettyCashDate: d.pettyCashDate ? d.pettyCashDate.split("T")[0] : "",
    pettyCashNo: d.pettyCashNo ?? "",
    employeeCode: d.supplierCodeSnapshot ?? "",
    employee: d.supplierNameSnapshot ?? d.supplierName ?? "",
    supplierCode: d.supplierCodeSnapshot ?? "",
    supplierName: d.supplierNameSnapshot ?? "",
    disbursementType: d.disbursementType ?? "",
    particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(d.particulars, remarks),
    remarks: d.remarks ?? "",
    amount: String(d.amount ?? 0),
    netAmount: String(d.netAmount ?? 0),
    vatType: d.vatType ?? "",
    vatPercent: String(d.vatPercent ?? 0),
    vatAmount: String(d.vatAmount ?? 0),
    ewtCode: d.ewtCode ?? "",
    ewtPercent: String(d.ewtPercent ?? 0),
    ewtAmount: String(d.ewtAmount ?? 0),
    disburseAmount: String(d.disburseAmount ?? d.amount ?? 0),
    responsibilityCenter: d.responsibilityCenterSnapshot ?? "",
    responsibilityCenterName: d.responsibilityCenterSnapshot ?? "",
    responsibilityCenterCode: d.responsibilityCenterCodeSnapshot ?? "",
  }));

  const formValues: PettyCashReplenishmentFormValues = {
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    status: StatusFromApi[dto.status] ?? PettyCashReplenishmentStatuses.Draft,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    accountCode: dto.accountCodeSnapshot ?? "",
    accountTitle: normalizePettyCashReplenishmentCashAccountTitle(dto.accountTitleSnapshot),
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    remarks,
    entries,
    attachments: [],
  };

  const createdUser = dtoExtras.createdByUser;
  const updatedUser = dtoExtras.updatedByUser;
  const totals = calculatePettyCashReplenishmentTotals(entries);

  return {
    id: dto.id,
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    accountCode: dto.accountCodeSnapshot ?? "",
    accountTitle: normalizePettyCashReplenishmentCashAccountTitle(dto.accountTitleSnapshot),
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    amount: totals.totalAmount || (typeof dto.amount === "number" ? dto.amount : Number(dto.amount ?? 0)),
    disburseAmount: totals.disburseAmount || Number(dtoExtras.disburseAmount ?? dto.amount ?? 0),
    remarks,
    status: StatusFromApi[dto.status] ?? PettyCashReplenishmentStatuses.Draft,
    createdBy: createdUser ? `${createdUser.firstName ?? ""} ${createdUser.lastName ?? ""}`.trim() : "",
    createdAt: dto.createdAt,
    updatedBy: updatedUser ? `${updatedUser.firstName ?? ""} ${updatedUser.lastName ?? ""}`.trim() : "",
    updatedAt: dto.updatedAt,
    formValues,
  };
}

export function mapPettyCashReplenishmentFormValuesToCreateDto(values: PettyCashReplenishmentFormValues): CreatePettyCashReplenishmentDto {
  const remarks = values.remarks.trim();
  const entries =
    values.status === PettyCashReplenishmentStatuses.Draft
      ? (values.entries ?? []).filter(isPettyCashReplenishmentEntryPopulated)
      : (values.entries ?? []);
  const rawDetails = entries.flatMap((item, entryIndex) => {
    if (item.voucherDetails && item.voucherDetails.length > 0) {
      return item.voucherDetails.map((detail, dIndex) => ({
        lineNumber: entryIndex * 100 + dIndex + 1,
        pettyCashDate: detail.date || item.pettyCashDate || undefined,
        pettyCashNo: item.pettyCashNo,
        supplierCode: detail.supplierCode || item.supplierCode,
        supplierName: detail.supplierName || item.supplierName || item.employee,
        disbursementType: detail.disbursementType || item.disbursementType,
        particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(detail.particulars || item.particulars, remarks),
        remarks: detail.remarks || item.remarks,
        amount: parseMoneyNumberInput(String(detail.amount ?? 0)),
        netAmount: parseMoneyNumberInput(String(detail.netAmount ?? detail.amount ?? 0)),
        vatType: detail.vatType || "",
        vatPercent: parseMoneyNumberInput(String(detail.vatPercent ?? 0)),
        vatAmount: parseMoneyNumberInput(String(detail.vatAmount ?? 0)),
        ewtCode: detail.ewtCode || "",
        ewtPercent: parseMoneyNumberInput(String(detail.ewtPercent ?? 0)),
        ewtAmount: parseMoneyNumberInput(String(detail.ewtAmount ?? 0)),
        disburseAmount: parseMoneyNumberInput(String(detail.disburseAmount ?? detail.amount ?? 0)),
        responsibilityCenterCode: detail.responsibilityCenterCode || item.responsibilityCenterCode,
        responsibilityCenter: detail.responsibilityCenterName || item.responsibilityCenterName,
      }));
    }

    return [
      {
        lineNumber: entryIndex + 1,
        pettyCashDate: item.pettyCashDate || undefined,
        pettyCashNo: item.pettyCashNo,
        supplierCode: item.supplierCode,
        supplierName: item.supplierName || item.employee,
        disbursementType: item.disbursementType,
        particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(item.particulars, remarks),
        remarks: item.remarks,
        amount: parseMoneyNumberInput(item.amount),
        netAmount: parseMoneyNumberInput(item.netAmount || item.amount),
        vatType: item.vatType,
        vatPercent: parseMoneyNumberInput(item.vatPercent),
        vatAmount: parseMoneyNumberInput(item.vatAmount),
        ewtCode: item.ewtCode,
        ewtPercent: parseMoneyNumberInput(item.ewtPercent),
        ewtAmount: parseMoneyNumberInput(item.ewtAmount),
        disburseAmount: parseMoneyNumberInput(item.disburseAmount || item.amount),
        responsibilityCenterCode: item.responsibilityCenterCode,
        responsibilityCenter: item.responsibilityCenterName,
      },
    ];
  });

  const details = rawDetails.map((detail, idx) => ({ ...detail, lineNumber: idx + 1 }));
  const totalAmount = details.reduce((sum, d) => sum + (d.amount || 0), 0);

  return {
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    partyCode: values.partyCode,
    partyName: values.partyName,
    accountCode: values.accountCode,
    accountTitle: normalizePettyCashReplenishmentCashAccountTitle(values.accountTitle),
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    projectCode: values.projectCode,
    projectName: values.projectName,
    currencyCode: values.currency || "PHP",
    exchangeRate: parseMoneyNumberInput(values.exchangeRate) || 1.0,
    amount: totalAmount,
    remarks,
    status: (values.status && values.status !== "Open"
      ? StatusToApi[values.status as PettyCashReplenishmentStatus]
      : "DRAFT") as CreatePettyCashReplenishmentDto["status"],
    details,
  };
}

function isPettyCashReplenishmentEntryPopulated(item: PettyCashReplenishmentEntry) {
  return Boolean(
    item.pettyCashNo.trim() ||
    item.employee?.trim() ||
    item.supplierName?.trim() ||
    item.amount.trim(),
  );
}

export function mapPettyCashReplenishmentFormValuesToUpdateDto(values: PettyCashReplenishmentFormValues): UpdatePettyCashReplenishmentDto {
  return mapPettyCashReplenishmentFormValuesToCreateDto(values) as UpdatePettyCashReplenishmentDto;
}

export async function fetchPettyCashReplenishmentList(
  params?: FetchPettyCashReplenishmentListParams,
): Promise<MappedPettyCashReplenishmentListResponse> {
  const queryParams: PettyCashReplenishmentQueryParams = {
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
    queryParams.status = (StatusToApi[params.status as PettyCashReplenishmentStatus] ??
      params.status) as PettyCashReplenishmentQueryParams["status"];
  }

  const response = (await pettyCashReplenishmentControllerFindAllV1(queryParams)) as PettyCashReplenishmentListResponseDto;
  return {
    data: (response?.items ?? []).map(mapPettyCashReplenishmentRecordFromDto),
    meta: response?.meta ?? { page: 1, limit: 50, total: 0, totalPages: 1 },
  };
}

export async function fetchPettyCashReplenishmentCopyFromCandidates(params: {
  branchUnitId?: number | null;
  limit?: number;
  page?: number;
  partyCode?: string | null;
  partyName?: string | null;
  target: "cash-voucher" | "disbursement-voucher";
}) {
  const response = await ApiClient.get<{ records: PettyCashReplenishmentCopyFromCandidate[] }>(
    "/cash-disbursement/petty-cash-replenishment/copy-from/candidates",
    {
      params: cleanCopyFromQueryParams({
        branchUnitId: params.branchUnitId,
        limit: params.limit ?? 100,
        page: params.page ?? 1,
        partyCode: params.partyCode,
        partyName: params.partyName,
        target: params.target,
      }),
    },
  );

  return response.data.records;
}

export async function fetchPettyCashReplenishmentById(id: string): Promise<PettyCashReplenishmentRecord> {
  const response = (await pettyCashReplenishmentControllerFindOneV1(id)) as PettyCashReplenishmentResponseDto;
  return mapPettyCashReplenishmentRecordFromDto(response);
}

export async function fetchNextPettyCashReplenishmentNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumber(pettyCashReplenishmentControllerSuggestTransactionNumberV1, { branchUnitId });
}

export async function createPettyCashReplenishmentApi(values: PettyCashReplenishmentFormValues): Promise<PettyCashReplenishmentRecord> {
  const payload = mapPettyCashReplenishmentFormValuesToCreateDto(values);
  const response = (await pettyCashReplenishmentControllerCreateV1(payload)) as PettyCashReplenishmentResponseDto;
  return mapPettyCashReplenishmentRecordFromDto(response);
}

export async function updatePettyCashReplenishmentApi(
  id: string,
  values: PettyCashReplenishmentFormValues,
): Promise<PettyCashReplenishmentRecord> {
  const payload = mapPettyCashReplenishmentFormValuesToUpdateDto(values);
  const response = (await pettyCashReplenishmentControllerUpdateV1(id, payload)) as PettyCashReplenishmentResponseDto;
  return mapPettyCashReplenishmentRecordFromDto(response);
}

export async function updatePettyCashReplenishmentStatusApi(
  id: string,
  status: PettyCashReplenishmentStatus,
): Promise<PettyCashReplenishmentRecord> {
  const apiStatus = StatusToApi[status] as UpdatePettyCashReplenishmentStatusDtoStatus;
  const response = (await pettyCashReplenishmentControllerUpdateStatusV1(id, { status: apiStatus })) as PettyCashReplenishmentResponseDto;
  return mapPettyCashReplenishmentRecordFromDto(response);
}

export async function deletePettyCashReplenishmentApi(id: string): Promise<{ success: boolean; message: string }> {
  await pettyCashReplenishmentControllerRemoveV1(id);
  return { success: true, message: "Deleted successfully" };
}
