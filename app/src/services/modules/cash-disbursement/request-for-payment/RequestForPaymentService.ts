"use client";

import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import type {
  RequestForPaymentFormValues,
  RequestForPaymentItem,
  RequestForPaymentRecord,
  RequestForPaymentStatus,
} from "@/app/src/types/modules/cash-disbursement/request-for-payment/RequestForPaymentTypes";

type ApiStatus = "DRAFT" | "FOR_APPROVAL" | "APPROVED" | "DISAPPROVED" | "CANCELLED" | "CLOSED";
type DetailDto = {
  id: string;
  date?: string | null;
  refType?: string | null;
  refNumber?: string | null;
  particulars?: string | null;
  responsibilityCenterCode?: string | null;
  responsibilityCenter?: string | null;
  amount: number;
  remarks?: string | null;
};
type RecordDto = {
  id: string;
  transactionNo: string;
  documentDate: string;
  dateNeeded: string;
  partyCode: string;
  partyName: string;
  partyTin?: string | null;
  partyAddress?: string | null;
  paymentMethod: string;
  bankAccountNo?: string | null;
  bankName?: string | null;
  responsibilityCenterCode?: string | null;
  responsibilityCenter?: string | null;
  projectCode?: string | null;
  projectName?: string | null;
  currencyCode: string;
  exchangeRate: number;
  amount: number;
  remarks?: string | null;
  status: ApiStatus;
  createdAt: string;
  updatedAt: string;
  details?: DetailDto[];
};
type ListDto = { items: RecordDto[]; meta: { page: number; limit: number; total: number; totalPages: number } };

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

function mapRecord(dto: RecordDto): RequestForPaymentRecord {
  const items: RequestForPaymentItem[] = (dto.details ?? []).map((detail) => ({
    id: detail.id,
    date: detail.date ?? "",
    refType: (detail.refType ?? "Manual") as RequestForPaymentItem["refType"],
    refNumber: detail.refNumber ?? "",
    particulars: detail.particulars ?? "",
    responsibilityCenterCode: detail.responsibilityCenterCode ?? "",
    responsibilityCenterName: detail.responsibilityCenter ?? "",
    amount: String(detail.amount ?? 0),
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
    paymentMethod: dto.paymentMethod as RequestForPaymentFormValues["paymentMethod"],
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
    paymentMethod: formValues.paymentMethod,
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

function toPayload(values: RequestForPaymentFormValues, status: RequestForPaymentStatus) {
  return {
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    dateNeeded: values.dateNeeded,
    partyCode: values.partyCode,
    partyName: values.partyName,
    partyTin: values.partyTin,
    partyAddress: values.partyAddress,
    paymentMethod: values.paymentMethod,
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
        remarks: item.remarks,
      })),
  };
}

export async function fetchRequestForPaymentList(params?: Record<string, unknown>) {
  const response = await ApiClient.get<ListDto>("/cash-disbursement/request-for-payment", { params });
  return { data: response.data.items.map(mapRecord), meta: response.data.meta };
}
export async function fetchRequestForPaymentById(id: string) {
  const response = await ApiClient.get<RecordDto>(`/cash-disbursement/request-for-payment/${id}`);
  return mapRecord(response.data);
}
export async function fetchNextRequestForPaymentNumber() {
  const response = await ApiClient.get<{ transactionNo: string }>("/cash-disbursement/request-for-payment/transaction-number");
  return response.data.transactionNo;
}
export async function createRequestForPaymentApi(values: RequestForPaymentFormValues, status: RequestForPaymentStatus) {
  const response = await ApiClient.post<RecordDto>("/cash-disbursement/request-for-payment", toPayload(values, status));
  return mapRecord(response.data);
}
export async function updateRequestForPaymentApi(id: string, values: RequestForPaymentFormValues, status: RequestForPaymentStatus) {
  const response = await ApiClient.patch<RecordDto>(`/cash-disbursement/request-for-payment/${id}`, toPayload(values, status));
  return mapRecord(response.data);
}
export async function updateRequestForPaymentStatusApi(id: string, status: RequestForPaymentStatus) {
  const response = await ApiClient.patch<RecordDto>(`/cash-disbursement/request-for-payment/${id}/status`, { status: statusToApi[status] });
  return mapRecord(response.data);
}
export async function deleteRequestForPaymentApi(id: string) {
  await ApiClient.delete(`/cash-disbursement/request-for-payment/${id}`);
}
