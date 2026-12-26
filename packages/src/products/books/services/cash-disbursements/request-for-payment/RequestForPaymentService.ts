"use client";

import { formatLoadedExchangeRate } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { formatRequestForPaymentAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import {
  requestForPaymentControllerCreateV1,
  requestForPaymentControllerFindAllV1,
  requestForPaymentControllerFindOneV1,
  requestForPaymentControllerRemoveV1,
  requestForPaymentControllerUpdateStatusV1,
  requestForPaymentControllerUpdatePutV1,
} from "@gr8books/frontend/shared/generated/api/request-for-payment/request-for-payment";
import type {
  CreateRequestForPaymentDto,
  RequestForPaymentControllerFindAllV1Params,
  RequestForPaymentControllerFindAllV1Status,
  RequestForPaymentResponseDto,
  UpdateRequestForPaymentDto,
  UpdateRequestForPaymentStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  RequestForPaymentFormValues,
  RequestForPaymentItem,
  RequestForPaymentRecord,
  RequestForPaymentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";

type ApiStatus = RequestForPaymentResponseDto["status"];
type RequestForPaymentSourceModule = "PO" | "APV";
export type RequestForPaymentCopyDocument = {
  id: string;
  sourceModule: RequestForPaymentSourceModule;
  source: string;
  sourceNo: string;
  documentDate: string;
  partyId: string | null;
  partyCode: string;
  partyName: string;
  currency: string;
  exchangeRate: number;
  remarks: string;
  details: Array<{
    id: string;
    lineNumber: number;
    particulars: string;
    amount: number;
    responsibilityCenterId: string | null;
    responsibilityCenterName: string | null;
  }>;
};
type RequestForPaymentListParams = Omit<RequestForPaymentControllerFindAllV1Params, "status" | "amountFrom" | "amountTo"> & {
  status?: string;
  amountFrom?: number | string;
  amountTo?: number | string;
};

export const RequestForPaymentQueryKeys = {
  all: ["request-for-payment"] as const,
  list: (filters?: unknown) => [...RequestForPaymentQueryKeys.all, "list", filters] as const,
  record: (id?: string) => [...RequestForPaymentQueryKeys.all, id] as const,
};

const statusFromApi: Record<ApiStatus, RequestForPaymentStatus> = {
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  APPROVED: "Approved",
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
  CLOSED: "Closed",
};
const statusToApi: Record<RequestForPaymentStatus, ApiStatus> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Approved: "APPROVED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
};

function mapRecord(dto: RequestForPaymentResponseDto): RequestForPaymentRecord {
  const items: RequestForPaymentItem[] = (dto.details ?? []).map((detail, index) => {
    const nullable = detail as typeof detail & Record<string, string | number | null | undefined>;
    const text = (key: string) => (nullable[key] == null ? "" : String(nullable[key]));
    const money = (value: number | null | undefined) => formatRequestForPaymentAmount(Number(value ?? 0));
    const percent = (value: number | null | undefined) => (Number(value ?? 0) ? `${formatRequestForPaymentAmount(Number(value))}%` : "");
    return {
      id: detail.id ?? `item-${index + 1}`,
      date: detail.date ?? "",
      // Client view of the typed links: which source module, and its document / line ids.
      sourceModule: detail.purchaseOrderEntryId ? "PO" : detail.accountsPayableVoucherDetailId ? "APV" : undefined,
      sourceRecordId: (detail.purchaseOrderEntryId ? detail.purchaseOrderId : detail.accountsPayableVoucherId) ?? undefined,
      sourceDetailId: detail.purchaseOrderEntryId ?? detail.accountsPayableVoucherDetailId ?? undefined,
      sourceTransactionNoSnapshot: detail.sourceTransactionNoSnapshot ?? undefined,
      sourcePartyCodeSnapshot: detail.sourcePartyCodeSnapshot ?? undefined,
      sourcePartyNameSnapshot: detail.sourcePartyNameSnapshot ?? undefined,
      sourceCurrencyCodeSnapshot: detail.sourceCurrencyCodeSnapshot ?? undefined,
      sourceAmountSnapshot: detail.sourceAmountSnapshot ?? undefined,
      particulars: detail.particulars ?? "",
      responsibilityCenterCode: detail.responsibilityCenterCode ?? "",
      responsibilityCenterName: detail.responsibilityCenter ?? "",
      partyId: text("partyId") || undefined,
      supplierCode: text("supplierCode") || dto.partyCode || "",
      supplierName: text("supplierName") || dto.partyName || "",
      disbursementType: text("disbursementType"),
      disbursementTypeId: text("disbursementTypeId") || undefined,
      accountCode: text("accountCode"),
      accountTitle: text("accountTitle"),
      vatType: text("vatType"),
      vatTypeId: text("vatTypeId") || undefined,
      atcCode: text("atcCode"),
      atcTaxId: text("atcId") || undefined,
      amount: money(detail.amount),
      atcTreatment: (detail.atcTreatment as RequestForPaymentItem["atcTreatment"]) ?? "None",
      vatPercent: percent(detail.vatPercent),
      vatAmount: money(detail.vatAmount),
      netAmount: money(detail.netOfVatAmount ?? detail.grossAmount ?? detail.amount),
      atcPercent: percent(detail.atcPercent),
      atcAmount: money(detail.atcAmount),
      grossAmount: money(detail.grossAmount ?? detail.amount),
      disburseAmount: money(detail.totalAmount ?? detail.amount),
      availableAmount: detail.availableAmount ?? undefined,
      remarks: detail.remarks ?? "",
    };
  });
  const status = statusFromApi[dto.status] ?? "Draft";
  const formValues: RequestForPaymentFormValues = {
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    dateNeeded: dto.dateNeeded,
    status,
    partyCode: dto.partyCode ?? "",
    partyName: dto.partyName ?? "",
    termId: dto.termId ?? "",
    termName: dto.termName ?? "",
    paymentSchedules: dto.paymentSchedules ?? [],
    paymentTypeId: dto.paymentTypeId ?? "",
    paymentTypeName: dto.paymentTypeName ?? "",
    bankId: dto.bankId ?? "",
    bankAccountNo: dto.bankAccountNo ?? "",
    bankName: dto.bankName ?? "",
    toBank: dto.toBank ?? "",
    toAccountNo: dto.toAccountNo ?? "",
    responsibilityCenter: dto.responsibilityCenter ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCode ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    currency: dto.currencyCode,
    exchangeRate: formatLoadedExchangeRate(Number(dto.exchangeRate ?? 1)),
    remarks: dto.remarks ?? "",
    items,
    attachments: [],
  };
  return {
    id: dto.id,
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    dateNeeded: dto.dateNeeded,
    partyCode: dto.partyCode ?? "",
    partyName: dto.partyName ?? "",
    termId: formValues.termId,
    termName: formValues.termName,
    paymentTypeId: formValues.paymentTypeId,
    paymentTypeName: formValues.paymentTypeName,
    responsibilityCenterCode: dto.responsibilityCenterCode ?? "",
    responsibilityCenterName: dto.responsibilityCenter ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    bankId: dto.bankId ?? "",
    bankName: dto.bankName ?? "",
    bankAccountNo: dto.bankAccountNo ?? "",
    toBank: dto.toBank ?? "",
    toAccountNo: dto.toAccountNo ?? "",
    allowedVoucherTypes: dto.allowedVoucherTypes ?? ["CV", "DV"],
    reservedAmount: Number(dto.reservedAmount ?? 0),
    paidAmount: Number(dto.paidAmount ?? 0),
    balanceAmount: Number(dto.balanceAmount ?? dto.amount ?? 0),
    nextPaymentSchedule: dto.nextPaymentSchedule ?? undefined,
    vouchers: dto.vouchers?.map((voucher) => ({ ...voucher, amount: Number(voucher.amount) })),
    amount: Number(dto.amount ?? 0),
    currency: dto.currencyCode,
    remarks: dto.remarks ?? "",
    status,
    createdBy: "",
    createdAt: dto.createdAt,
    updatedBy: "",
    updatedAt: dto.updatedAt,
    formValues,
  };
}

function toPayload(values: RequestForPaymentFormValues, status: RequestForPaymentStatus): CreateRequestForPaymentDto {
  return {
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    dateNeeded: values.dateNeeded,
    partyCode: values.partyCode,
    partyName: values.partyName,
    termId: values.termId,
    termName: values.termName,
    paymentSchedules: (values.paymentSchedules ?? []).map((row) => ({ ...row, percentage: Number(row.percentage.toFixed(4)) })),
    paymentTypeId: values.paymentTypeId,
    paymentTypeName: values.paymentTypeName,
    bankId: values.bankId,
    bankAccountNo: values.bankAccountNo,
    bankName: values.bankName,
    toBank: values.toBank,
    toAccountNo: values.toAccountNo,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    projectCode: values.projectCode,
    projectName: values.projectName,
    currencyCode: values.currency || "PHP",
    exchangeRate: parseMoneyNumberInput(values.exchangeRate) || 1,
    remarks: values.remarks,
    status: statusToApi[status],
    details: values.items
      .filter((item) => item.sourceModule || item.particulars.trim() || item.disbursementType.trim() || parseMoneyNumberInput(item.amount) > 0)
      .map((item, index) => {
        const vatTypeId = Number(item.vatTypeId);
        const atcId = Number(item.atcTaxId);
        const hasAtc = (item.atcTreatment ?? "None") !== "None";
        return {
          lineNumber: index + 1,
          date: item.date || undefined,
          // Copy From links travel as the typed source line id; the server derives the PO/APV header.
          purchaseOrderEntryId: item.sourceModule === "PO" ? item.sourceDetailId : undefined,
          accountsPayableVoucherDetailId: item.sourceModule === "APV" ? item.sourceDetailId : undefined,
          particulars: item.particulars,
          responsibilityCenterCode: item.responsibilityCenterCode,
          responsibilityCenter: item.responsibilityCenterName,
          // Copied lines are always on the header payee; the server enforces it.
          partyId: item.sourceModule ? undefined : item.partyId || undefined,
          supplierCode: item.sourceModule ? undefined : item.supplierCode || undefined,
          supplierName: item.sourceModule ? undefined : item.supplierName || undefined,
          disbursementTypeId: item.disbursementTypeId || undefined,
          disbursementType: item.disbursementType || undefined,
          vatTypeId: Number.isInteger(vatTypeId) && vatTypeId > 0 ? vatTypeId : undefined,
          vatType: item.vatType || undefined,
          atcId: hasAtc && Number.isInteger(atcId) && atcId > 0 ? atcId : undefined,
          atcCode: hasAtc ? item.atcCode || undefined : undefined,
          amount: parseMoneyNumberInput(item.amount),
          atcTreatment: item.atcTreatment ?? "None",
          remarks: item.remarks,
        };
      }),
  };
}

export async function fetchRequestForPaymentCopyFromCandidates(branchUnitId?: number | null) {
  const records: RequestForPaymentCopyDocument[] = [];
  for (let page = 1; ; page += 1) {
    const response = await ApiClient.get<{
      records: RequestForPaymentCopyDocument[];
      pagination: { hasNext: boolean };
    }>("/cash-disbursements/request-for-payment/copy-from/candidates", {
      params: { branchUnitId: branchUnitId ?? undefined, page, limit: 100 },
    });
    records.push(...response.data.records);
    if (!response.data.pagination.hasNext) return records;
  }
}

export async function fetchRequestForPaymentList(params?: RequestForPaymentListParams) {
  const { status, amountFrom, amountTo, ...rest } = params ?? {};
  const apiStatus = status && status !== "All"
    ? status in statusToApi
      ? statusToApi[status as RequestForPaymentStatus]
      : (status.toUpperCase().replace(/\s+/g, "_") as RequestForPaymentControllerFindAllV1Status)
    : undefined;
  const response = await requestForPaymentControllerFindAllV1({
    ...rest,
    status: apiStatus,
    amountFrom: amountFrom === undefined || amountFrom === "" ? undefined : Number(amountFrom),
    amountTo: amountTo === undefined || amountTo === "" ? undefined : Number(amountTo),
  });
  return { data: response.items.map(mapRecord), meta: response.meta };
}
/** Requests with a line copied from the given PO or APV, newest first. */
export async function fetchRequestsForPaymentBySource(sourceModule: RequestForPaymentSourceModule, sourceRecordId: string) {
  const response = await ApiClient.get<{ items: RequestForPaymentResponseDto[] }>("/cash-disbursements/request-for-payment", {
    params: { [sourceModule === "PO" ? "sourcePurchaseOrderId" : "sourceApvId"]: sourceRecordId, page: 1, limit: 100 },
  });
  return response.data.items.map(mapRecord);
}
export async function fetchRequestForPaymentById(id: string) {
  const response = await requestForPaymentControllerFindOneV1(id);
  return mapRecord(response);
}
export async function fetchNextRequestForPaymentNumber(branchUnitId?: number) {
  return fetchTransactionNumberPreview("RFP", branchUnitId);
}
export async function createRequestForPaymentApi(values: RequestForPaymentFormValues, status: RequestForPaymentStatus) {
  const response = await requestForPaymentControllerCreateV1(toPayload(values, status));
  return mapRecord(response);
}
export async function updateRequestForPaymentApi(id: string, values: RequestForPaymentFormValues, status: RequestForPaymentStatus) {
  const response = await requestForPaymentControllerUpdatePutV1(id, toPayload(values, status) as UpdateRequestForPaymentDto);
  return mapRecord(response);
}
export async function updateRequestForPaymentStatusApi(id: string, status: RequestForPaymentStatus, reason?: string) {
  const response = await requestForPaymentControllerUpdateStatusV1(id, {
    status: statusToApi[status] as UpdateRequestForPaymentStatusDtoStatus,
    reason,
  });
  return mapRecord(response);
}
export async function deleteRequestForPaymentApi(id: string) {
  await requestForPaymentControllerRemoveV1(id);
}
