"use client";

import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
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
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";

type ApiStatus = RequestForPaymentResponseDto["status"];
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
  const items: RequestForPaymentItem[] = (dto.details ?? []).map((detail, index) => ({
    id: detail.id ?? `item-${index + 1}`,
    date: detail.date ?? "",
    refType: (detail.refType ?? "Manual") as RequestForPaymentItem["refType"],
    refNumber: detail.refNumber ?? "",
    particulars: detail.particulars ?? "",
    responsibilityCenterCode: detail.responsibilityCenterCode ?? "",
    responsibilityCenterName: detail.responsibilityCenter ?? "",
    amount: String(detail.amount ?? 0),
    atcTreatment: (detail.atcTreatment as RequestForPaymentItem["atcTreatment"]) ?? "None",
    atcPercent: String(detail.atcPercent ?? 0),
    atcAmount: String(detail.atcAmount ?? 0),
    grossAmount: String(detail.grossAmount ?? detail.amount ?? 0),
    totalAmount: String(detail.totalAmount ?? detail.amount ?? 0),
    remarks: detail.remarks ?? "",
  }));
  const status = statusFromApi[dto.status] ?? "Draft";
  const formValues: RequestForPaymentFormValues = {
    transactionNo: dto.transactionNo,
    documentDate: dto.documentDate,
    dateNeeded: dto.dateNeeded,
    status,
    partyCode: dto.partyCode ?? "",
    partyName: dto.partyName ?? "",
    partyTin: dto.partyTin ?? "",
    partyAddress: dto.partyAddress ?? "",
    termId: dto.termId ?? "",
    termName: dto.termName ?? "",
    paymentTypeId: dto.paymentTypeId ?? "",
    paymentTypeName: dto.paymentTypeName ?? "",
    bankAccountNo: dto.bankAccountNo ?? "",
    bankName: dto.bankName ?? "",
    responsibilityCenter: dto.responsibilityCenter ?? "",
    responsibilityCenterCode: dto.responsibilityCenterCode ?? "",
    projectCode: dto.projectCode ?? "",
    projectName: dto.projectName ?? "",
    currency: dto.currencyCode,
    exchangeRate: String(dto.exchangeRate ?? 1),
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
    bankName: dto.bankName ?? "",
    bankAccountNo: dto.bankAccountNo ?? "",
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
    partyTin: values.partyTin,
    partyAddress: values.partyAddress,
    termId: values.termId,
    termName: values.termName,
    paymentTypeId: values.paymentTypeId,
    paymentTypeName: values.paymentTypeName,
    bankAccountNo: values.bankAccountNo,
    bankName: values.bankName,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenter: values.responsibilityCenter,
    projectCode: values.projectCode,
    projectName: values.projectName,
    currencyCode: values.currency || "PHP",
    exchangeRate: parseMoneyNumberInput(values.exchangeRate) || 1,
    remarks: values.remarks,
    status: statusToApi[status],
    details: values.items
      .filter((item) => item.particulars.trim() || item.refNumber.trim() || item.amount.trim())
      .map((item, index) => ({
        lineNumber: index + 1,
        date: item.date || undefined,
        refType: item.refType,
        refNumber: item.refNumber,
        particulars: item.particulars,
        responsibilityCenterCode: item.responsibilityCenterCode,
        responsibilityCenter: item.responsibilityCenterName,
        amount: parseMoneyNumberInput(item.amount),
        atcTreatment: item.atcTreatment ?? "None",
        atcPercent: parseMoneyNumberInput(item.atcPercent ?? "0"),
        remarks: item.remarks,
      })),
  };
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
