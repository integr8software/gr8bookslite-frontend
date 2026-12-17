"use client";

import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { cleanCopyFromQueryParams } from "@gr8books/frontend/shared/utils/query.util";
import {
  pettyCashReplenishmentControllerCreateV1,
  pettyCashReplenishmentControllerFindAllV1,
  pettyCashReplenishmentControllerFindOneV1,
  pettyCashReplenishmentControllerRemoveV1,
  pettyCashReplenishmentControllerUpdateStatusV1,
  pettyCashReplenishmentControllerUpdatePutV1,
} from "@gr8books/frontend/shared/generated/api/petty-cash-replenishment/petty-cash-replenishment";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import { PettyCashReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  CreatePettyCashReplenishmentDto,
  PettyCashReplenishmentListResponseDto,
  PettyCashReplenishmentResponseDto,
  UpdatePettyCashReplenishmentDto,
  UpdatePettyCashReplenishmentStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  PettyCashReplenishmentEntry,
  PettyCashReplenishmentFormValues,
  PettyCashReplenishmentRecord,
  PettyCashReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  calculatePettyCashReplenishmentTotals,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  PettyCashReplenishmentCashAccountCode,
  normalizePettyCashReplenishmentCashAccountTitle,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentData";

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
  currency: string;
  details: Array<{
    amount: number;
    netPayableAmount: number;
    custodianPartyId?: string | null;
    supplierPartyId?: string | null;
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
    pettyCashDate?: string | null;
    pettyCashNo?: string | null;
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
  /** The fund's account; a PCR without detail lines is copied as one line to it. */
  fundAccountId?: string | null;
  fundAccountCode?: string | null;
  fundAccountTitle?: string | null;
  id: string;
  partyCode: string;
  partyId?: string | null;
  partyName: string;
  projectCode?: string | null;
  projectName?: string | null;
  projectId?: string | null;
  remarks?: string | null;
  source: "Petty Cash Replenishment";
  sourceNo: string;
  transactionNo: string;
};

export type FetchPettyCashReplenishmentListParams = {
  sourcePcvId?: string;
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

export type PettyCashReplenishmentAuditEvent = {
  action: string;
  label: string;
  referenceNo: string;
  actor: string;
  createdAt: string;
  remarks: string;
};

type MappedPettyCashReplenishmentListResponse = Omit<PettyCashReplenishmentListResponseDto, "items"> & {
  data: PettyCashReplenishmentRecord[];
};

export const StatusFromApi: Record<string, PettyCashReplenishmentStatus> = {
  DRAFT: PettyCashReplenishmentStatuses.Draft,
  FOR_APPROVAL: "For Approval",
  APPROVED: PettyCashReplenishmentStatuses.Approved,
  POSTED: PettyCashReplenishmentStatuses.Approved,
  SAVED: PettyCashReplenishmentStatuses.Approved,
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

export const StatusToApi: Record<PettyCashReplenishmentStatus, string> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Approved: "APPROVED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

export function mapPettyCashReplenishmentRecordFromDto(dto: PettyCashReplenishmentResponseDto): PettyCashReplenishmentRecord {
  const dtoExtras = dto as PettyCashReplenishmentResponseDto & PettyCashReplenishmentResponseExtras;
  const remarks = (dto.remarks ?? "").trim();
  const entriesByPettyCashNo = new Map<string, PettyCashReplenishmentEntry>();

  (dto.details ?? []).forEach((d, index) => {
    const pettyCashNo = d.pettyCashNo ?? d.voucherNo ?? "";
    const pettyCashDate = (d.pettyCashDate ?? d.date)?.split("T")[0] ?? "";
    const amount = Number(d.grossAmount ?? 0);
    const netAmount = Number(d.netOfVatAmount ?? 0);
    const vatAmount = Number(d.vatAmount ?? 0);
    const atcAmount = Number(d.atcAmount ?? 0);
    const disburseAmount = Number(d.netPayableAmount ?? d.grossAmount ?? 0);
    const supplierCode = d.supplierCode ?? d.supplierCodeSnapshot ?? "";
    const supplierName = d.supplierName ?? d.supplierNameSnapshot ?? "";
    const responsibilityCenter = d.responsibilityCenterSnapshot ?? d.responsibilityCenter ?? "";
    const responsibilityCenterCode = d.responsibilityCenterCodeSnapshot ?? d.responsibilityCenterCode ?? "";
    const particulars = getPettyCashReplenishmentParticularsWithRemarksFallback(d.particulars, remarks);
    const groupKey = pettyCashNo || `detail-${d.id ?? index + 1}`;
    const voucherDetail = {
      amount: String(amount),
      date: pettyCashDate,
      disbursementType: d.disbursementType ?? d.disbursementTypeSnapshot ?? "",
      disbursementTypeId: d.disbursementTypeId ?? "",
      disbursementAccountId: d.disbursementAccountId ?? "",
      accountCodeSnapshot: d.accountCodeSnapshot ?? "",
      accountTitleSnapshot: d.accountTitleSnapshot ?? "",
      disburseAmount: String(disburseAmount),
      atcAmount: String(atcAmount),
      atcCode: d.atcCode ?? "",
      atcTreatment: (d.atcTreatment as "Inclusive" | "Gross Up" | "None") ?? "None",
      atcId: d.atcId ?? null,
      atcPercent: String(d.atcRate ?? 0),
      netAmount: String(netAmount),
      particulars,
      responsibilityCenterCode,
      responsibilityCenterName: responsibilityCenter,
      supplierCode,
      supplierPartyId: d.supplierPartyId ?? "",
      supplierName,
      vatAmount: String(vatAmount),
      vatPercent: String(d.vatPercent ?? 0),
      vatType: d.vatType ?? "",
      vatTypeId: d.vatTypeId ?? null,
    };
    const existingEntry = entriesByPettyCashNo.get(groupKey);

    if (existingEntry) {
      existingEntry.pettyCashVoucherId ||= d.pettyCashVoucherId ?? undefined;
      existingEntry.amount = String(parseMoneyNumberInput(existingEntry.amount) + amount);
      existingEntry.netAmount = String(parseMoneyNumberInput(existingEntry.netAmount) + netAmount);
      existingEntry.vatAmount = String(parseMoneyNumberInput(existingEntry.vatAmount) + vatAmount);
      existingEntry.atcAmount = String(parseMoneyNumberInput(existingEntry.atcAmount) + atcAmount);
      existingEntry.disburseAmount = String(parseMoneyNumberInput(existingEntry.disburseAmount) + disburseAmount);
      existingEntry.voucherDetails?.push(voucherDetail);
      return;
    }

    entriesByPettyCashNo.set(groupKey, {
      id: d.id ? String(d.id) : `entry-${index + 1}`,
      pettyCashDate,
      pettyCashNo,
      pettyCashVoucherId: d.pettyCashVoucherId ?? undefined,
      employeeCode: d.custodianCode ?? d.custodianCodeSnapshot ?? dto.partyCodeSnapshot ?? dto.partyCode ?? "",
      custodianPartyId: d.custodianPartyId ?? "",
      employee: d.custodianName ?? d.custodianNameSnapshot ?? dto.partyNameSnapshot ?? dto.partyName ?? "",
      supplierCode,
      supplierPartyId: d.supplierPartyId ?? "",
      supplierName,
      disbursementType: d.disbursementType ?? d.disbursementTypeSnapshot ?? "",
      disbursementTypeId: d.disbursementTypeId ?? "",
      disbursementAccountId: d.disbursementAccountId ?? "",
      accountCodeSnapshot: d.accountCodeSnapshot ?? "",
      accountTitleSnapshot: d.accountTitleSnapshot ?? "",
      particulars,
      remarks: "",
      amount: String(amount),
      netAmount: String(netAmount),
      vatType: d.vatType ?? "",
      vatTypeId: d.vatTypeId ?? null,
      vatPercent: String(d.vatPercent ?? 0),
      vatAmount: String(vatAmount),
      atcCode: d.atcCode ?? "",
      atcTreatment: (d.atcTreatment as "Inclusive" | "Gross Up" | "None") ?? "None",
      atcId: d.atcId ?? null,
      atcPercent: String(d.atcRate ?? 0),
      atcAmount: String(atcAmount),
      disburseAmount: String(disburseAmount),
      responsibilityCenter,
      responsibilityCenterName: responsibilityCenter,
      responsibilityCenterCode,
      voucherDetails: [voucherDetail],
    });
  });

  const entries = Array.from(entriesByPettyCashNo.values());

  const formValues: PettyCashReplenishmentFormValues = {
    fundId: dto.fundId ?? "",
    fundCode: dto.fundCode ?? "",
    fundName: dto.fundName ?? "",
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    status: StatusFromApi[dto.status] ?? PettyCashReplenishmentStatuses.Draft,
    partyCode: dto.partyCodeSnapshot ?? dto.partyCode ?? "",
    partyName: dto.partyNameSnapshot ?? dto.partyName ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? dto.responsibilityCenter ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? dto.responsibilityCenterCode ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    projectId: dto.projectId ?? "",
    accountCode: PettyCashReplenishmentCashAccountCode,
    accountTitle: normalizePettyCashReplenishmentCashAccountTitle(),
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
    fundId: dto.fundId ?? "",
    fundCode: dto.fundCode ?? "",
    fundName: dto.fundName ?? "",
    closedAt: dto.closedAt ?? null,
    branchUnitId: dto.branchUnitId,
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    partyCode: dto.partyCodeSnapshot ?? dto.partyCode ?? "",
    partyName: dto.partyNameSnapshot ?? dto.partyName ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? dto.responsibilityCenter ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? dto.responsibilityCenterCode ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    projectId: dto.projectId ?? "",
    accountCode: PettyCashReplenishmentCashAccountCode,
    accountTitle: normalizePettyCashReplenishmentCashAccountTitle(),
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
        custodianCode: item.employeeCode || values.partyCode,
        custodianPartyId: item.custodianPartyId || undefined,
        custodianName: item.employee || values.partyName,
        supplierCode: detail.supplierCode || item.supplierCode,
        supplierPartyId: detail.supplierPartyId || item.supplierPartyId || undefined,
        supplierName: detail.supplierName || item.supplierName,
        disbursementTypeId: detail.disbursementTypeId || item.disbursementTypeId || undefined,
        disbursementAccountId: detail.disbursementAccountId || item.disbursementAccountId || undefined,
        disbursementType: detail.disbursementType || item.disbursementType,
        particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(detail.particulars || item.particulars, remarks),
        grossAmount: parseMoneyNumberInput(String(detail.amount ?? 0)),
        netOfVatAmount: parseMoneyNumberInput(String(detail.netAmount ?? detail.amount ?? 0)),
        vatType: detail.vatType || "",
        vatTypeId: detail.vatTypeId ?? undefined,
        vatPercent: parseMoneyNumberInput(String(detail.vatPercent ?? 0)),
        vatAmount: parseMoneyNumberInput(String(detail.vatAmount ?? 0)),
        atcCode: detail.atcCode || "",
        atcTreatment: detail.atcTreatment ?? item.atcTreatment ?? "None",
        atcId: detail.atcId ?? undefined,
        atcRate: parseMoneyNumberInput(String(detail.atcPercent ?? 0)),
        atcAmount: parseMoneyNumberInput(String(detail.atcAmount ?? 0)),
        netPayableAmount: parseMoneyNumberInput(String(detail.disburseAmount ?? detail.amount ?? 0)),
        responsibilityCenterCode: detail.responsibilityCenterCode || item.responsibilityCenterCode,
        responsibilityCenter:
          detail.responsibilityCenterName || item.responsibilityCenterName || item.responsibilityCenter,
      }));
    }

    return [
      {
        lineNumber: entryIndex + 1,
        pettyCashDate: item.pettyCashDate || undefined,
        pettyCashNo: item.pettyCashNo,
        custodianCode: item.employeeCode || values.partyCode,
        custodianPartyId: item.custodianPartyId || undefined,
        custodianName: item.employee || values.partyName,
        supplierCode: item.supplierCode,
        supplierPartyId: item.supplierPartyId || undefined,
        supplierName: item.supplierName,
        disbursementTypeId: item.disbursementTypeId || undefined,
        disbursementAccountId: item.disbursementAccountId || undefined,
        disbursementType: item.disbursementType,
        particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(item.particulars, remarks),
        grossAmount: parseMoneyNumberInput(item.amount),
        netOfVatAmount: parseMoneyNumberInput(item.netAmount || item.amount),
        vatType: item.vatType,
        vatTypeId: item.vatTypeId ?? undefined,
        vatPercent: parseMoneyNumberInput(item.vatPercent),
        vatAmount: parseMoneyNumberInput(item.vatAmount),
        atcCode: item.atcCode,
        atcTreatment: item.atcTreatment ?? "None",
        atcId: item.atcId ?? undefined,
        atcRate: parseMoneyNumberInput(item.atcPercent),
        atcAmount: parseMoneyNumberInput(item.atcAmount),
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
    partyName: values.partyName,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    fundId: values.fundId || undefined,
    projectId: values.projectId,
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
    sourcePcvId: params?.sourcePcvId,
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
  search?: string;
  sourceId?: string;
  target: "cash-voucher" | "disbursement-voucher";
}) {
  const response = await ApiClient.get<{ records: PettyCashReplenishmentCopyFromCandidate[] }>(
    "/cash-disbursements/petty-cash-replenishment/copy-from/candidates",
    {
      params: cleanCopyFromQueryParams({
        branchUnitId: params.branchUnitId,
        limit: params.limit ?? 100,
        page: params.page ?? 1,
        partyCode: params.partyCode,
        partyName: params.partyName,
        search: params.search,
        sourceId: params.sourceId,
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

export async function fetchPettyCashReplenishmentAuditTrail(id: string): Promise<PettyCashReplenishmentAuditEvent[]> {
  const response = await ApiClient.get<PettyCashReplenishmentAuditEvent[]>(
    `/cash-disbursements/petty-cash-replenishment/${id}/audit-trail`,
  );
  return response.data;
}

export async function fetchNextPettyCashReplenishmentNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumberPreview("PCR", branchUnitId);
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
  const response = (await pettyCashReplenishmentControllerUpdatePutV1(id, payload)) as PettyCashReplenishmentResponseDto;
  return mapPettyCashReplenishmentRecordFromDto(response);
}

export async function updatePettyCashReplenishmentStatusApi(
  id: string,
  status: PettyCashReplenishmentStatus,
  reason?: string,
): Promise<PettyCashReplenishmentRecord> {
  const apiStatus = StatusToApi[status] as UpdatePettyCashReplenishmentStatusDtoStatus;
  const response = (await pettyCashReplenishmentControllerUpdateStatusV1(id, { status: apiStatus, reason })) as PettyCashReplenishmentResponseDto;
  return mapPettyCashReplenishmentRecordFromDto(response);
}

export async function deletePettyCashReplenishmentApi(id: string): Promise<{ success: boolean; message: string }> {
  await pettyCashReplenishmentControllerRemoveV1(id);
  return { success: true, message: "Deleted successfully" };
}
