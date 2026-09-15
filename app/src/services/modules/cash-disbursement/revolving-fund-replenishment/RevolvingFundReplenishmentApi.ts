"use client";

import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import { cleanCopyFromQueryParams } from "@/app/src/utils/query.util";
import {
  revolvingFundReplenishmentControllerCreateV1,
  revolvingFundReplenishmentControllerFindAllV1,
  revolvingFundReplenishmentControllerFindOneV1,
  revolvingFundReplenishmentControllerRemoveV1,
  revolvingFundReplenishmentControllerSuggestTransactionNumberV1,
  revolvingFundReplenishmentControllerUpdateStatusV1,
  revolvingFundReplenishmentControllerUpdateV1,
} from "@/app/src/generated/api/revolving-fund-replenishment/revolving-fund-replenishment";
import { fetchTransactionNumber } from "@/app/src/services/shared/transaction-number/TransactionNumberApi";
import { RevolvingFundReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  CreateRevolvingFundReplenishmentDto,
  RevolvingFundReplenishmentDetailDto,
  RevolvingFundReplenishmentListResponseDto,
  RevolvingFundReplenishmentResponseDto,
  UpdateRevolvingFundReplenishmentDto,
  UpdateRevolvingFundReplenishmentStatusDtoStatus,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import type {
  RevolvingFundReplenishmentEntry,
  RevolvingFundReplenishmentFormValues,
  RevolvingFundReplenishmentRecord,
  RevolvingFundReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { calculateRevolvingFundReplenishmentTotals } from "@/app/src/data/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentData";

type AuditUserSnapshot = {
  firstName?: string | null;
  lastName?: string | null;
};

type RevolvingFundReplenishmentResponseExtras = {
  createdByUser?: AuditUserSnapshot | null;
  disburseAmount?: number | string | null;
  updatedByUser?: AuditUserSnapshot | null;
};

type RevolvingFundReplenishmentQueryParams = NonNullable<Parameters<typeof revolvingFundReplenishmentControllerFindAllV1>[0]>;
export type RevolvingFundReplenishmentCopyFromCandidate = {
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
    disbursementType?: string | null;
    disburseAmount: number;
    ewtAmount: number;
    ewtCode?: string | null;
    ewtPercent: number;
    id: string;
    lineNumber: number;
    netAmount: number;
    particulars?: string | null;
    responsibilityCenter?: string | null;
    responsibilityCenterId?: string | null;
    revolvingFundDate?: string | null;
    revolvingFundNo?: string | null;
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
  source: "Revolving Fund Replenishment";
  sourceNo: string;
  transactionNo: string;
};

export type FetchRevolvingFundReplenishmentListParams = {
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

type MappedRevolvingFundReplenishmentListResponse = Omit<RevolvingFundReplenishmentListResponseDto, "items"> & {
  data: RevolvingFundReplenishmentRecord[];
};

export const StatusFromApi: Record<string, RevolvingFundReplenishmentStatus> = {
  DRAFT: RevolvingFundReplenishmentStatuses.Draft,
  FOR_APPROVAL: "For Approval",
  APPROVED: "Posted",
  POSTED: "Posted",
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

export const StatusToApi: Record<RevolvingFundReplenishmentStatus, string> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

export function mapRevolvingFundReplenishmentRecordFromDto(dto: RevolvingFundReplenishmentResponseDto): RevolvingFundReplenishmentRecord {
  const dtoExtras = dto as RevolvingFundReplenishmentResponseDto & RevolvingFundReplenishmentResponseExtras;
  const entries: RevolvingFundReplenishmentEntry[] = (dto.details ?? []).map((d: RevolvingFundReplenishmentDetailDto, index: number) => {
    const rawNo = (d.revolvingFundNo ?? d.voucherNo ?? "").replace(/^RF:/i, "");
    return {
      id: d.id ? String(d.id) : `entry-${index + 1}`,
      revolvingFundDate: d.revolvingFundDate ? d.revolvingFundDate.split("T")[0] : "",
      revolvingFundNo: rawNo,
      employeeCode: d.supplierCodeSnapshot ?? "",
      employee: d.supplierNameSnapshot ?? d.supplierName ?? "",
      supplierCode: d.supplierCodeSnapshot ?? "",
      supplierName: d.supplierNameSnapshot ?? "",
      disbursementType: (d as { disbursementType?: string }).disbursementType ?? "",
      particulars: d.particulars ?? "",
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
    };
  });

  const formValues: RevolvingFundReplenishmentFormValues = {
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    status: StatusFromApi[dto.status] ?? RevolvingFundReplenishmentStatuses.Draft,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    accountCode: dto.accountCodeSnapshot ?? "",
    accountTitle: dto.accountTitleSnapshot ?? "",
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    remarks: dto.remarks ?? "",
    entries,
    attachments: [],
  };

  const createdUser = dtoExtras.createdByUser;
  const updatedUser = dtoExtras.updatedByUser;
  const totals = calculateRevolvingFundReplenishmentTotals(entries);

  return {
    id: dto.id,
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    accountCode: dto.accountCodeSnapshot ?? "",
    accountTitle: dto.accountTitleSnapshot ?? "",
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    amount: totals.totalAmount || (typeof dto.amount === "number" ? dto.amount : Number(dto.amount ?? 0)),
    disburseAmount: totals.disburseAmount || Number(dtoExtras.disburseAmount ?? dto.amount ?? 0),
    remarks: dto.remarks ?? "",
    status: StatusFromApi[dto.status] ?? RevolvingFundReplenishmentStatuses.Draft,
    createdBy: createdUser ? `${createdUser.firstName ?? ""} ${createdUser.lastName ?? ""}`.trim() : "",
    createdAt: dto.createdAt,
    updatedBy: updatedUser ? `${updatedUser.firstName ?? ""} ${updatedUser.lastName ?? ""}`.trim() : "",
    updatedAt: dto.updatedAt,
    formValues,
  };
}

export function mapRevolvingFundReplenishmentFormValuesToCreateDto(
  values: RevolvingFundReplenishmentFormValues,
): CreateRevolvingFundReplenishmentDto {
  const entries =
    values.status === RevolvingFundReplenishmentStatuses.Draft
      ? (values.entries ?? []).filter(isRevolvingFundReplenishmentEntryPopulated)
      : (values.entries ?? []);
  const rawDetails = entries.flatMap((item, entryIndex) => {
    const rawNo = item.revolvingFundNo.trim();
    const formattedRefNo = rawNo ? (rawNo.toUpperCase().startsWith("RF:") ? rawNo : `RF:${rawNo}`) : "";

    if (item.voucherDetails && item.voucherDetails.length > 0) {
      return item.voucherDetails.map((detail, dIndex) => ({
        lineNumber: entryIndex * 100 + dIndex + 1,
        revolvingFundDate: detail.date || item.revolvingFundDate || undefined,
        revolvingFundNo: formattedRefNo,
        voucherNo: formattedRefNo,
        supplierCode: detail.supplierCode || item.supplierCode,
        supplierName: detail.supplierName || item.supplierName || item.employee,
        disbursementType: detail.disbursementType || item.disbursementType,
        particulars: detail.particulars || item.particulars,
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
        revolvingFundDate: item.revolvingFundDate || undefined,
        revolvingFundNo: formattedRefNo,
        voucherNo: formattedRefNo,
        supplierCode: item.supplierCode,
        supplierName: item.supplierName || item.employee,
        disbursementType: item.disbursementType,
        particulars: item.particulars,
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
    accountTitle: values.accountTitle,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    projectCode: values.projectCode,
    projectName: values.projectName,
    currencyCode: values.currency || "PHP",
    exchangeRate: parseMoneyNumberInput(values.exchangeRate) || 1.0,
    amount: totalAmount,
    remarks: values.remarks,
    status: (values.status && values.status !== "Open"
      ? StatusToApi[values.status as RevolvingFundReplenishmentStatus]
      : "DRAFT") as CreateRevolvingFundReplenishmentDto["status"],
    details: details as RevolvingFundReplenishmentDetailDto[],
  };
}

function isRevolvingFundReplenishmentEntryPopulated(item: RevolvingFundReplenishmentEntry) {
  return Boolean(
    item.revolvingFundNo.trim() ||
    item.employee?.trim() ||
    item.supplierName?.trim() ||
    item.amount.trim(),
  );
}

export function mapRevolvingFundReplenishmentFormValuesToUpdateDto(
  values: RevolvingFundReplenishmentFormValues,
): UpdateRevolvingFundReplenishmentDto {
  return mapRevolvingFundReplenishmentFormValuesToCreateDto(values) as UpdateRevolvingFundReplenishmentDto;
}

export async function fetchRevolvingFundReplenishmentList(
  params?: FetchRevolvingFundReplenishmentListParams,
): Promise<MappedRevolvingFundReplenishmentListResponse> {
  const queryParams: RevolvingFundReplenishmentQueryParams = {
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
    queryParams.status = (StatusToApi[params.status as RevolvingFundReplenishmentStatus] ??
      params.status) as RevolvingFundReplenishmentQueryParams["status"];
  }

  const response = (await revolvingFundReplenishmentControllerFindAllV1(queryParams)) as RevolvingFundReplenishmentListResponseDto;
  return {
    data: (response?.items ?? []).map(mapRevolvingFundReplenishmentRecordFromDto),
    meta: response?.meta ?? { page: 1, limit: 50, total: 0, totalPages: 1 },
  };
}

export async function fetchRevolvingFundReplenishmentCopyFromCandidates(params: {
  branchUnitId?: number | null;
  limit?: number;
  page?: number;
  partyCode?: string | null;
  partyName?: string | null;
  target: "cash-voucher" | "disbursement-voucher";
}) {
  const response = await ApiClient.get<{ records: RevolvingFundReplenishmentCopyFromCandidate[] }>(
    "/cash-disbursement/revolving-fund-replenishment/copy-from/candidates",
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

export async function fetchRevolvingFundReplenishmentById(id: string): Promise<RevolvingFundReplenishmentRecord> {
  const response = (await revolvingFundReplenishmentControllerFindOneV1(id)) as RevolvingFundReplenishmentResponseDto;
  return mapRevolvingFundReplenishmentRecordFromDto(response);
}

export async function fetchNextRevolvingFundReplenishmentNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumber(revolvingFundReplenishmentControllerSuggestTransactionNumberV1, { branchUnitId });
}

export async function createRevolvingFundReplenishmentApi(
  values: RevolvingFundReplenishmentFormValues,
): Promise<RevolvingFundReplenishmentRecord> {
  const payload = mapRevolvingFundReplenishmentFormValuesToCreateDto(values);
  const response = (await revolvingFundReplenishmentControllerCreateV1(payload)) as RevolvingFundReplenishmentResponseDto;
  return mapRevolvingFundReplenishmentRecordFromDto(response);
}

export async function updateRevolvingFundReplenishmentApi(
  id: string,
  values: RevolvingFundReplenishmentFormValues,
): Promise<RevolvingFundReplenishmentRecord> {
  const payload = mapRevolvingFundReplenishmentFormValuesToUpdateDto(values);
  const response = (await revolvingFundReplenishmentControllerUpdateV1(id, payload)) as RevolvingFundReplenishmentResponseDto;
  return mapRevolvingFundReplenishmentRecordFromDto(response);
}

export async function updateRevolvingFundReplenishmentStatusApi(
  id: string,
  status: RevolvingFundReplenishmentStatus,
): Promise<RevolvingFundReplenishmentRecord> {
  const apiStatus = StatusToApi[status] as UpdateRevolvingFundReplenishmentStatusDtoStatus;
  const response = (await revolvingFundReplenishmentControllerUpdateStatusV1(id, {
    status: apiStatus,
  })) as RevolvingFundReplenishmentResponseDto;
  return mapRevolvingFundReplenishmentRecordFromDto(response);
}

export async function deleteRevolvingFundReplenishmentApi(id: string): Promise<{ success: boolean; message: string }> {
  await revolvingFundReplenishmentControllerRemoveV1(id);
  return { success: true, message: "Deleted successfully" };
}
