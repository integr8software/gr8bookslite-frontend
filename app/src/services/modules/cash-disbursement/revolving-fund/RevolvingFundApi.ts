"use client";

import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import { cleanCopyFromQueryParams } from "@/app/src/utils/query.util";
import {
  revolvingFundControllerCreateV1,
  revolvingFundControllerFindAllV1,
  revolvingFundControllerFindOneV1,
  revolvingFundControllerRemoveV1,
  revolvingFundControllerSuggestTransactionNumberV1,
  revolvingFundControllerUpdateStatusV1,
  revolvingFundControllerUpdateV1,
} from "@/app/src/generated/api/revolving-fund/revolving-fund";
import { fetchTransactionNumber } from "@/app/src/services/shared/transaction-number/TransactionNumberApi";
import { RevolvingFundStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  CreateRevolvingFundDto,
  RevolvingFundDetailDto,
  RevolvingFundListResponseDto,
  RevolvingFundResponseDto,
  UpdateRevolvingFundDto,
  UpdateRevolvingFundStatusDtoStatus,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import type {
  RevolvingFundFormValues,
  RevolvingFundItem,
  RevolvingFundRecord,
  RevolvingFundStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import {
  calculateRevolvingFundTotals,
  getRevolvingFundParticularsWithRemarksFallback,
} from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";

type AuditUserSnapshot = {
  firstName?: string | null;
  lastName?: string | null;
};

type RevolvingFundResponseExtras = {
  accountTitle?: string | null;
  createdByUser?: AuditUserSnapshot | null;
  disburseAmount?: number | string | null;
  updatedByUser?: AuditUserSnapshot | null;
};

type RevolvingFundDetailExtras = {
  type?: string | null;
};

type RevolvingFundQueryParams = NonNullable<Parameters<typeof revolvingFundControllerFindAllV1>[0]>;
export type RevolvingFundCopyFromCandidate = {
  accountCode?: string | null;
  accountTitle?: string | null;
  amount: number;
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
    supplierName?: string | null;
    vatAmount: number;
    vatPercent: number;
    vatType?: string | null;
    disbursementType?: string | null;
    expenseType?: string | null;
  }>;
  disburseAmount: number;
  documentDate: string;
  exchangeRate: number;
  id: string;
  partyCode: string;
  partyId?: string | null;
  partyName: string;
  projectCode?: string | null;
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
  APPROVED: "Posted",
  POSTED: "Posted",
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};

export const StatusToApi: Record<RevolvingFundStatus, string> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

export function mapRevolvingFundRecordFromDto(dto: RevolvingFundResponseDto): RevolvingFundRecord {
  const dtoExtras = dto as RevolvingFundResponseDto & RevolvingFundResponseExtras;
  const remarks = (dto.remarks ?? "").trim();
  const items: RevolvingFundItem[] = (dto.details ?? []).map((d: RevolvingFundDetailDto & RevolvingFundDetailExtras, index: number) => {
    const disbursementType = d.expenseType ?? d.type ?? "";
    return {
      id: d.id ? String(d.id) : `item-${index + 1}`,
      disbursementType,
      expenseType: disbursementType,
      date: d.itemDate || d.date ? String(d.itemDate || d.date).split("T")[0] : "",
      supplierCode: d.supplierCodeSnapshot ?? "",
      supplierName: d.supplierNameSnapshot ?? "",
      orNo: d.orNo ?? "",
      tinNo: d.tinNo ?? "",
      particulars: getRevolvingFundParticularsWithRemarksFallback(d.particulars, remarks),
      remarks: d.remarks ?? "",
      amount: String(d.grossAmount ?? 0),
      netAmount: String(d.netAmount ?? 0),
      vatPercent: String(d.vatPercent ?? 0),
      vatAmount: String(d.vatAmount ?? 0),
      ewtCode: d.ewtCode ?? "",
      ewtPercent: String(d.ewtPercent ?? 0),
      ewtAmount: String(d.ewtAmount ?? 0),
      disburseAmount: String(d.disburseAmount ?? d.grossAmount ?? 0),
      type: disbursementType,
      vatType: d.vatType ?? "",
      grossAmount: String(d.grossAmount ?? 0),
      responsibilityCenterCode: d.responsibilityCenterCodeSnapshot ?? "",
      responsibilityCenterName: d.responsibilityCenterSnapshot ?? "",
    };
  });

  const formValues: RevolvingFundFormValues = {
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    status: StatusFromApi[dto.status] ?? RevolvingFundStatuses.Draft,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    responsibilityCenter: dto.responsibilityCenterSnapshot ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCodeSnapshot ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    accountCode: dto.accountCodeSnapshot ?? "",
    accountTitle: dtoExtras.accountTitle ?? "",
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
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    partyCode: dto.partyCodeSnapshot ?? "",
    partyName: dto.partyNameSnapshot ?? "",
    accountCode: dto.accountCodeSnapshot ?? "",
    accountTitle: dtoExtras.accountTitle ?? "",
    currency: dto.currencyCode,
    exchangeRate: dto.exchangeRate !== undefined && dto.exchangeRate !== null ? String(dto.exchangeRate) : "1.00",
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

export function mapRevolvingFundFormValuesToCreateDto(values: RevolvingFundFormValues): CreateRevolvingFundDto {
  const remarks = values.remarks.trim();
  const items =
    values.status === RevolvingFundStatuses.Draft ? (values.items ?? []).filter(isRevolvingFundItemPopulated) : (values.items ?? []);
  const details = items.map((item, index) => ({
    lineNumber: index + 1,
    itemDate: item.date || undefined,
    supplierCode: item.supplierCode,
    supplierName: item.supplierName,
    particulars: getRevolvingFundParticularsWithRemarksFallback(item.particulars, remarks),
    responsibilityCenterCode: item.responsibilityCenterCode,
    responsibilityCenter: item.responsibilityCenterName,
    grossAmount: parseMoneyNumberInput(item.grossAmount || item.amount),
    vatType: item.vatType,
    vatPercent: parseMoneyNumberInput(item.vatPercent),
    vatAmount: parseMoneyNumberInput(item.vatAmount),
    netAmount: parseMoneyNumberInput(item.netAmount),
    ewtCode: item.ewtCode,
    ewtPercent: parseMoneyNumberInput(item.ewtPercent),
    ewtAmount: parseMoneyNumberInput(item.ewtAmount),
    disburseAmount: parseMoneyNumberInput(item.disburseAmount),
    expenseType: item.disbursementType || item.expenseType || item.type || undefined,
  }));

  const totalAmount = details.reduce((sum, d) => sum + (d.disburseAmount || 0), 0);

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
    remarks,
    status: (values.status && values.status !== "Open"
      ? StatusToApi[values.status as RevolvingFundStatus]
      : "DRAFT") as CreateRevolvingFundDto["status"],
    details,
  };
}

export function mapRevolvingFundFormValuesToUpdateDto(values: RevolvingFundFormValues): UpdateRevolvingFundDto {
  const createDto = mapRevolvingFundFormValuesToCreateDto(values);
  return {
    ...createDto,
  };
}

export async function fetchRevolvingFundList(params: FetchRevolvingFundListParams = {}): Promise<MappedRevolvingFundListResponse> {
  const query: RevolvingFundQueryParams = {
    page: params.page,
    limit: params.limit,
    search: params.search,
    partyCode: params.partyCode,
    startDate: params.startDate,
    endDate: params.endDate,
    amountFrom: params.amountFrom,
    amountTo: params.amountTo,
    branchUnitId: params.branchUnitId,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  };

  if (params.status && params.status !== "all" && params.status !== "All") {
    query.status = (StatusToApi[params.status as RevolvingFundStatus] ?? params.status) as RevolvingFundQueryParams["status"];
  }

  const response = await revolvingFundControllerFindAllV1(query);
  const items = (response.items ?? []).map(mapRevolvingFundRecordFromDto);

  return {
    ...response,
    data: items,
  };
}

export async function fetchRevolvingFundById(id: string): Promise<RevolvingFundRecord> {
  const response = await revolvingFundControllerFindOneV1(id);
  return mapRevolvingFundRecordFromDto(response);
}

export async function createRevolvingFundApi(values: RevolvingFundFormValues): Promise<RevolvingFundRecord> {
  const dto = mapRevolvingFundFormValuesToCreateDto(values);
  const response = await revolvingFundControllerCreateV1(dto);
  return mapRevolvingFundRecordFromDto(response);
}

export async function updateRevolvingFundApi(id: string, values: RevolvingFundFormValues): Promise<RevolvingFundRecord> {
  const dto = mapRevolvingFundFormValuesToUpdateDto(values);
  const response = await revolvingFundControllerUpdateV1(id, dto);
  return mapRevolvingFundRecordFromDto(response);
}

export async function updateRevolvingFundStatusApi(id: string, status: RevolvingFundStatus): Promise<RevolvingFundRecord> {
  const apiStatus = StatusToApi[status];
  const response = await revolvingFundControllerUpdateStatusV1(id, {
    status: apiStatus as UpdateRevolvingFundStatusDtoStatus,
  });
  return mapRevolvingFundRecordFromDto(response);
}

export async function deleteRevolvingFundApi(id: string): Promise<void> {
  await revolvingFundControllerRemoveV1(id);
}

export async function fetchNextRevolvingFundNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumber(revolvingFundControllerSuggestTransactionNumberV1, { branchUnitId });
}

export async function fetchRevolvingFundCopyFromCandidates(params: {
  branchUnitId?: number;
  partyCode?: string;
  search?: string;
} = {}): Promise<RevolvingFundCopyFromCandidate[]> {
  const response = await ApiClient.get<RevolvingFundCopyFromCandidate[] | { records: RevolvingFundCopyFromCandidate[] }>(
    "/cash-disbursement/revolving-fund/copy-from/candidates",
    {
      params: cleanCopyFromQueryParams(params),
    },
  );
  return Array.isArray(response.data) ? response.data : response.data.records ?? [];
}

function isRevolvingFundItemPopulated(item: RevolvingFundItem) {
  return (
    Boolean(item.disbursementType?.trim()) ||
    Boolean(item.particulars?.trim()) ||
    Boolean(item.supplierName?.trim()) ||
    Boolean(item.supplierCode?.trim()) ||
    Boolean(item.amount?.trim()) ||
    Boolean(item.responsibilityCenterCode?.trim())
  );
}
