"use client";

import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { cleanCopyFromQueryParams } from "@gr8books/frontend/shared/utils/query.util";
import {
  revolvingFundReplenishmentControllerCreateV1,
  revolvingFundReplenishmentControllerFindAllV1,
  revolvingFundReplenishmentControllerFindOneV1,
  revolvingFundReplenishmentControllerRemoveV1,
  revolvingFundReplenishmentControllerUpdateStatusV1,
  revolvingFundReplenishmentControllerUpdatePutV1,
} from "@gr8books/frontend/shared/generated/api/revolving-fund-replenishment/revolving-fund-replenishment";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import { RevolvingFundReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  CreateRevolvingFundReplenishmentDto,
  RevolvingFundReplenishmentDetailDto,
  RevolvingFundReplenishmentListResponseDto,
  RevolvingFundReplenishmentResponseDto,
  UpdateRevolvingFundReplenishmentDto,
  UpdateRevolvingFundReplenishmentStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  RevolvingFundReplenishmentEntry,
  RevolvingFundReplenishmentFormValues,
  RevolvingFundReplenishmentRecord,
  RevolvingFundReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  calculateRevolvingFundReplenishmentTotals,
  getRevolvingFundReplenishmentParticularsWithRemarksFallback,
  normalizeRevolvingFundReplenishmentCashAccountTitle,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentData";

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
    disburseAmount: number;
    disbursementType?: string | null;
    /** Stored line account; for a historical fund opening voucher it is the fund account (no expense type). */
    accountCodeSnapshot?: string | null;
    accountTitleSnapshot?: string | null;
    atcAmount: number;
    atcCode?: string | null;
    atcTreatment?: "Inclusive" | "Gross Up" | "None";
    atcId?: number | null;
    atcRate: number;
    id: string;
    lineNumber: number;
    netOfVatAmount: number;
    particulars?: string | null;
    revolvingFundDate?: string | null;
    revolvingFundNo?: string | null;
    responsibilityCenter?: string | null;
    responsibilityCenterId?: string | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    vatAmount: number;
    vatPercent: number;
    vatType?: string | null;
    vatTypeId?: number | null;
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
  sourceRfId?: string;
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

export type RevolvingFundReplenishmentAuditEvent = {
  action: string;
  label: string;
  referenceNo: string;
  actor: string;
  createdAt: string;
  remarks: string;
};

type MappedRevolvingFundReplenishmentListResponse = Omit<RevolvingFundReplenishmentListResponseDto, "items"> & {
  data: RevolvingFundReplenishmentRecord[];
};

export const StatusFromApi: Record<string, RevolvingFundReplenishmentStatus> = {
  DRAFT: RevolvingFundReplenishmentStatuses.Draft,
  FOR_APPROVAL: "For Approval",
  APPROVED: RevolvingFundReplenishmentStatuses.Approved,
  POSTED: RevolvingFundReplenishmentStatuses.Approved,
  SAVED: RevolvingFundReplenishmentStatuses.Approved,
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

export const StatusToApi: Record<RevolvingFundReplenishmentStatus, string> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Approved: "APPROVED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

export function mapRevolvingFundReplenishmentRecordFromDto(dto: RevolvingFundReplenishmentResponseDto): RevolvingFundReplenishmentRecord {
  const dtoExtras = dto as RevolvingFundReplenishmentResponseDto & RevolvingFundReplenishmentResponseExtras;
  const remarks = (dto.remarks ?? "").trim();
  const entriesByRevolvingFundNo = new Map<string, RevolvingFundReplenishmentEntry>();

  (dto.details ?? []).forEach((d, index) => {
    const detail = d as RevolvingFundReplenishmentDetailDto & {
      custodianCode?: string;
      custodianCodeSnapshot?: string;
      custodianName?: string;
      custodianNameSnapshot?: string;
      disbursementType?: string;
      atcTreatment?: "Inclusive" | "Gross Up" | "None";
    };
    const revolvingFundNo = detail.revolvingFundNo ?? detail.voucherNo ?? "";
    const revolvingFundDate = (detail.revolvingFundDate ?? detail.date)?.split("T")[0] ?? "";
    const amount = Number(detail.grossAmount ?? 0);
    const netAmount = Number(detail.netOfVatAmount ?? 0);
    const vatAmount = Number(detail.vatAmount ?? 0);
    const ewtAmount = Number(detail.atcAmount ?? 0);
    const disburseAmount = Number(detail.netPayableAmount ?? detail.grossAmount ?? 0);
    const supplierCode = detail.supplierCodeSnapshot ?? detail.supplierCode ?? "";
    const supplierName = detail.supplierNameSnapshot ?? detail.supplierName ?? "";
    const responsibilityCenter = detail.responsibilityCenterSnapshot ?? detail.responsibilityCenter ?? "";
    const responsibilityCenterCode = detail.responsibilityCenterCodeSnapshot ?? detail.responsibilityCenterCode ?? "";
    const particulars = getRevolvingFundReplenishmentParticularsWithRemarksFallback(detail.particulars, remarks);
    const groupKey = revolvingFundNo || `detail-${d.id ?? index + 1}`;
    const voucherDetail = {
      vatTypeId: detail.vatTypeId == null ? null : String(detail.vatTypeId),
      ewtId: detail.atcId == null ? null : String(detail.atcId),
      supplierPartyId: detail.supplierPartyId ?? "",
      amount: String(amount),
      date: revolvingFundDate,
      disbursementType: detail.disbursementType ?? detail.disbursementTypeSnapshot ?? "",
      disbursementTypeId: detail.disbursementTypeId ?? "",
      disbursementAccountId: detail.disbursementAccountId ?? "",
      accountCodeSnapshot: detail.accountCodeSnapshot ?? "",
      accountTitleSnapshot: detail.accountTitleSnapshot ?? "",
      disburseAmount: String(disburseAmount),
      ewtAmount: String(ewtAmount),
      ewtCode: detail.atcCode ?? "",
      atcTreatment: detail.atcTreatment ?? (detail.atcCode ? "Inclusive" : "None"),
      ewtPercent: String(detail.atcRate ?? 0),
      netAmount: String(netAmount),
      particulars,
      remarks: "",
      responsibilityCenterCode,
      responsibilityCenterName: responsibilityCenter,
      supplierCode,
      supplierName,
      vatAmount: String(vatAmount),
      vatPercent: String(detail.vatPercent ?? 0),
      vatType: detail.vatType ?? "",
    };
    const existingEntry = entriesByRevolvingFundNo.get(groupKey);

    if (existingEntry) {
      existingEntry.revolvingFundId ||= detail.revolvingFundId ?? undefined;
      existingEntry.amount = String(parseMoneyNumberInput(existingEntry.amount) + amount);
      existingEntry.netAmount = String(parseMoneyNumberInput(existingEntry.netAmount) + netAmount);
      existingEntry.vatAmount = String(parseMoneyNumberInput(existingEntry.vatAmount) + vatAmount);
      existingEntry.ewtAmount = String(parseMoneyNumberInput(existingEntry.ewtAmount) + ewtAmount);
      existingEntry.disburseAmount = String(parseMoneyNumberInput(existingEntry.disburseAmount) + disburseAmount);
      existingEntry.voucherDetails?.push(voucherDetail);
      return;
    }

    entriesByRevolvingFundNo.set(groupKey, {
      vatTypeId: detail.vatTypeId == null ? null : String(detail.vatTypeId),
      ewtId: detail.atcId == null ? null : String(detail.atcId),
      id: detail.id ? String(detail.id) : `entry-${index + 1}`,
      custodianPartyId: detail.custodianPartyId ?? "",
      supplierPartyId: detail.supplierPartyId ?? "",
      revolvingFundDate,
      revolvingFundNo,
      revolvingFundId: detail.revolvingFundId ?? undefined,
      employeeCode: detail.custodianCodeSnapshot ?? detail.custodianCode ?? dto.partyCodeSnapshot ?? dto.partyCode ?? "",
      employee: detail.custodianNameSnapshot ?? detail.custodianName ?? dto.partyNameSnapshot ?? dto.partyName ?? "",
      supplierCode,
      supplierName,
      disbursementType: detail.disbursementType ?? detail.disbursementTypeSnapshot ?? "",
      disbursementTypeId: detail.disbursementTypeId ?? "",
      disbursementAccountId: detail.disbursementAccountId ?? "",
      accountCodeSnapshot: detail.accountCodeSnapshot ?? "",
      accountTitleSnapshot: detail.accountTitleSnapshot ?? "",
      particulars,
      remarks: "",
      amount: String(amount),
      netAmount: String(netAmount),
      vatType: detail.vatType ?? "",
      vatPercent: String(detail.vatPercent ?? 0),
      vatAmount: String(vatAmount),
      ewtCode: detail.atcCode ?? "",
      atcTreatment: detail.atcTreatment ?? (detail.atcCode ? "Inclusive" : "None"),
      ewtPercent: String(detail.atcRate ?? 0),
      ewtAmount: String(ewtAmount),
      disburseAmount: String(disburseAmount),
      responsibilityCenter,
      responsibilityCenterName: responsibilityCenter,
      responsibilityCenterCode,
      voucherDetails: [voucherDetail],
    });
  });

  const entries = Array.from(entriesByRevolvingFundNo.values());

  const formValues: RevolvingFundReplenishmentFormValues = {
    fundId: dto.fundId ?? "",
    fundCode: dto.fundCode ?? "",
    fundName: dto.fundName ?? "",
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    status: StatusFromApi[dto.status] ?? RevolvingFundReplenishmentStatuses.Draft,
    partyCode: dto.partyCodeSnapshot ?? dto.partyCode ?? "",
    partyId: dto.partyId ?? "",
    partyName: dto.partyNameSnapshot ?? dto.partyName ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? dto.responsibilityCenter ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? dto.responsibilityCenterCode ?? "",
    projectId: dto.projectId ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    accountCode: "",
    accountTitle: normalizeRevolvingFundReplenishmentCashAccountTitle(null),
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    remarks,
    entries,
    attachments: [],
  };

  const createdUser = dtoExtras.createdByUser;
  const updatedUser = dtoExtras.updatedByUser;
  const totals = calculateRevolvingFundReplenishmentTotals(entries);

  return {
    id: dto.id,
    fundId: dto.fundId ?? "",
    fundCode: dto.fundCode ?? "",
    fundName: dto.fundName ?? "",
    closedAt: dto.closedAt ?? null,
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    partyCode: dto.partyCodeSnapshot ?? dto.partyCode ?? "",
    partyName: dto.partyNameSnapshot ?? dto.partyName ?? "",
    accountCode: "",
    accountTitle: normalizeRevolvingFundReplenishmentCashAccountTitle(null),
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
    amount: totals.totalAmount || (typeof dto.amount === "number" ? dto.amount : Number(dto.amount ?? 0)),
    disburseAmount: totals.disburseAmount || Number(dtoExtras.disburseAmount ?? dto.amount ?? 0),
    remarks,
    status: StatusFromApi[dto.status] ?? RevolvingFundReplenishmentStatuses.Draft,
    createdBy: createdUser ? `${createdUser.firstName ?? ""} ${createdUser.lastName ?? ""}`.trim() : "",
    createdAt: dto.createdAt,
    updatedBy: updatedUser ? `${updatedUser.firstName ?? ""} ${updatedUser.lastName ?? ""}`.trim() : "",
    updatedAt: dto.updatedAt,
    formValues,
  };
}

export function mapRevolvingFundReplenishmentFormValuesToCreateDto(values: RevolvingFundReplenishmentFormValues): CreateRevolvingFundReplenishmentDto {
  const remarks = values.remarks.trim();
  const entries =
    values.status === RevolvingFundReplenishmentStatuses.Draft
      ? (values.entries ?? []).filter(isRevolvingFundReplenishmentEntryPopulated)
      : (values.entries ?? []);
  const rawDetails = entries.flatMap((item, entryIndex) => {
    if (item.voucherDetails && item.voucherDetails.length > 0) {
      return item.voucherDetails.map((detail, dIndex) => ({
        lineNumber: entryIndex * 100 + dIndex + 1,
        revolvingFundDate: detail.date || item.revolvingFundDate || undefined,
        revolvingFundNo: item.revolvingFundNo,
        custodianCode: item.employeeCode || values.partyCode,
        custodianPartyId: item.custodianPartyId || values.partyId || undefined,
        custodianName: item.employee || values.partyName,
        supplierCode: detail.supplierCode || item.supplierCode,
        supplierPartyId: detail.supplierPartyId || item.supplierPartyId || undefined,
        supplierName: detail.supplierName || item.supplierName,
        disbursementTypeId: detail.disbursementTypeId || item.disbursementTypeId || undefined,
        disbursementAccountId: detail.disbursementAccountId || item.disbursementAccountId || undefined,
        disbursementType: detail.disbursementType || item.disbursementType,
        particulars: getRevolvingFundReplenishmentParticularsWithRemarksFallback(detail.particulars || item.particulars, remarks),
        grossAmount: parseMoneyNumberInput(String(detail.amount ?? 0)),
        netOfVatAmount: parseMoneyNumberInput(String(detail.netAmount ?? detail.amount ?? 0)),
        vatType: detail.vatType || "",
        vatTypeId: detail.vatTypeId ? Number(detail.vatTypeId) : undefined,
        vatPercent: parseMoneyNumberInput(String(detail.vatPercent ?? 0)),
        vatAmount: parseMoneyNumberInput(String(detail.vatAmount ?? 0)),
        atcCode: detail.ewtCode || "",
        atcTreatment: detail.atcTreatment ?? (detail.ewtCode ? "Inclusive" : "None"),
        atcId: detail.ewtId ? Number(detail.ewtId) : undefined,
        atcRate: parseMoneyNumberInput(String(detail.ewtPercent ?? 0)),
        atcAmount: parseMoneyNumberInput(String(detail.ewtAmount ?? 0)),
        netPayableAmount: parseMoneyNumberInput(String(detail.disburseAmount ?? detail.amount ?? 0)),
        responsibilityCenterCode: detail.responsibilityCenterCode || item.responsibilityCenterCode,
        responsibilityCenter:
          detail.responsibilityCenterName || item.responsibilityCenterName || item.responsibilityCenter,
      }));
    }

    return [
      {
        lineNumber: entryIndex + 1,
        revolvingFundDate: item.revolvingFundDate || undefined,
        revolvingFundNo: item.revolvingFundNo,
        custodianCode: item.employeeCode || values.partyCode,
        custodianPartyId: item.custodianPartyId || values.partyId || undefined,
        custodianName: item.employee || values.partyName,
        supplierCode: item.supplierCode,
        supplierPartyId: item.supplierPartyId || undefined,
        supplierName: item.supplierName,
        disbursementTypeId: item.disbursementTypeId || undefined,
        disbursementAccountId: item.disbursementAccountId || undefined,
        disbursementType: item.disbursementType,
        particulars: getRevolvingFundReplenishmentParticularsWithRemarksFallback(item.particulars, remarks),
        grossAmount: parseMoneyNumberInput(item.amount),
        netOfVatAmount: parseMoneyNumberInput(item.netAmount || item.amount),
        vatType: item.vatType,
        vatTypeId: item.vatTypeId ? Number(item.vatTypeId) : undefined,
        vatPercent: parseMoneyNumberInput(item.vatPercent),
        vatAmount: parseMoneyNumberInput(item.vatAmount),
        atcCode: item.ewtCode,
        atcTreatment: item.atcTreatment ?? (item.ewtCode ? "Inclusive" : "None"),
        atcId: item.ewtId ? Number(item.ewtId) : undefined,
        atcRate: parseMoneyNumberInput(item.ewtPercent),
        atcAmount: parseMoneyNumberInput(item.ewtAmount),
        netPayableAmount: parseMoneyNumberInput(item.disburseAmount || item.amount),
        responsibilityCenterCode: item.responsibilityCenterCode,
        responsibilityCenter: item.responsibilityCenterName || item.responsibilityCenter,
      },
    ];
  });

  const details = rawDetails.map((detail, idx) => ({ ...detail, lineNumber: idx + 1 }));
  const totalAmount = details.reduce((sum, d) => sum + (d.grossAmount || 0), 0);

  return {
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    partyCode: values.partyCode,
    partyId: values.partyId || undefined,
    partyName: values.partyName,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    fundId: values.fundId || undefined,
    projectId: values.projectId || undefined,
    currencyCode: values.currency || "PHP",
    exchangeRate: parseMoneyNumberInput(values.exchangeRate) || 1.0,
    amount: totalAmount,
    remarks,
    status: (values.status && values.status !== "Open"
      ? StatusToApi[values.status as RevolvingFundReplenishmentStatus]
      : "DRAFT") as CreateRevolvingFundReplenishmentDto["status"],
    details,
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

export function mapRevolvingFundReplenishmentFormValuesToUpdateDto(values: RevolvingFundReplenishmentFormValues): UpdateRevolvingFundReplenishmentDto {
  return mapRevolvingFundReplenishmentFormValuesToCreateDto(values) as UpdateRevolvingFundReplenishmentDto;
}

export async function fetchRevolvingFundReplenishmentList(
  params?: FetchRevolvingFundReplenishmentListParams,
): Promise<MappedRevolvingFundReplenishmentListResponse> {
  const queryParams: RevolvingFundReplenishmentQueryParams = {
    sourceRfId: params?.sourceRfId,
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
  search?: string;
  target: "cash-voucher" | "disbursement-voucher";
}) {
  const response = await ApiClient.get<{ records: RevolvingFundReplenishmentCopyFromCandidate[] }>(
    "/cash-disbursements/revolving-fund-replenishment/copy-from/candidates",
    {
      params: cleanCopyFromQueryParams({
        branchUnitId: params.branchUnitId,
        limit: params.limit ?? 100,
        page: params.page ?? 1,
        partyCode: params.partyCode,
        partyName: params.partyName,
        search: params.search,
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

export async function fetchRevolvingFundReplenishmentAuditTrail(id: string): Promise<RevolvingFundReplenishmentAuditEvent[]> {
  const response = await ApiClient.get<RevolvingFundReplenishmentAuditEvent[]>(
    `/cash-disbursements/revolving-fund-replenishment/${id}/audit-trail`,
  );
  return response.data;
}

export async function fetchNextRevolvingFundReplenishmentNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumberPreview("RFR", branchUnitId);
}

export async function createRevolvingFundReplenishmentApi(values: RevolvingFundReplenishmentFormValues): Promise<RevolvingFundReplenishmentRecord> {
  const payload = mapRevolvingFundReplenishmentFormValuesToCreateDto(values);
  const response = (await revolvingFundReplenishmentControllerCreateV1(payload)) as RevolvingFundReplenishmentResponseDto;
  return mapRevolvingFundReplenishmentRecordFromDto(response);
}

export async function updateRevolvingFundReplenishmentApi(
  id: string,
  values: RevolvingFundReplenishmentFormValues,
): Promise<RevolvingFundReplenishmentRecord> {
  const payload = mapRevolvingFundReplenishmentFormValuesToUpdateDto(values);
  const response = (await revolvingFundReplenishmentControllerUpdatePutV1(id, payload)) as RevolvingFundReplenishmentResponseDto;
  return mapRevolvingFundReplenishmentRecordFromDto(response);
}

export async function updateRevolvingFundReplenishmentStatusApi(
  id: string,
  status: RevolvingFundReplenishmentStatus,
  reason?: string,
): Promise<RevolvingFundReplenishmentRecord> {
  const apiStatus = StatusToApi[status] as UpdateRevolvingFundReplenishmentStatusDtoStatus;
  const response = (await revolvingFundReplenishmentControllerUpdateStatusV1(id, {
    status: apiStatus,
    reason,
  })) as RevolvingFundReplenishmentResponseDto;
  return mapRevolvingFundReplenishmentRecordFromDto(response);
}

export async function deleteRevolvingFundReplenishmentApi(id: string): Promise<{ success: boolean; message: string }> {
  await revolvingFundReplenishmentControllerRemoveV1(id);
  return { success: true, message: "Deleted successfully" };
}
