import axios from "axios";
import type { CashAdvanceEmployeeLimitBalances } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceLimitTypes";
import {
  cashAdvanceControllerCreateQuickEntryV1,
  cashAdvanceControllerCreateV1,
  cashAdvanceControllerEmployeeBalancesV1,
  cashAdvanceControllerFindAllV1,
  cashAdvanceControllerFindCopyFromCandidatesV1,
  cashAdvanceControllerFindOneV1,
  cashAdvanceControllerRemoveV1,
  cashAdvanceControllerSubmitApprovalV1,
  cashAdvanceControllerUpdateStatusV1,
  cashAdvanceControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/cash-advances/cash-advances";
import type {
  CashAdvanceControllerFindAllV1Params,
  CashAdvanceControllerFindCopyFromCandidatesV1Params,
  CashAdvanceCopyFromCandidateDto,
  CashAdvanceListResponseDto,
  CashAdvanceSingleResponseDto,
  CreateCashAdvanceDto,
  CreateCashAdvanceQuickEntryDto,
  UpdateCashAdvanceDto,
  UpdateCashAdvanceStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import { fetchResponsibilityCenterLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterLookupApi";
import { fetchPartyLookupOptions } from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import { cleanCopyFromQueryParams } from "@gr8books/frontend/shared/utils/query.util";
import { ApiClient, ApiClientError } from "@gr8books/frontend/shared/services/api/ApiClient";
import { withCashAdvanceRemarksFallback } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type {
  CashAdvanceFormValues,
  CashAdvanceRecord,
  CashAdvanceStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";

type ApiCashAdvanceStatus = UpdateCashAdvanceStatusDtoStatus | string;
type FetchCashAdvanceListParams = CashAdvanceControllerFindAllV1Params;
type FetchCashAdvanceListResponse = Omit<CashAdvanceListResponseDto, "data"> & { data: CashAdvanceRecord[] };

export type CashAdvanceCopyFromCandidate = CashAdvanceCopyFromCandidateDto;

export type CashAdvanceSettlementCandidate = {
  id: string;
  transactionNo: string;
  documentDate: string;
  branchUnitId: number | null;
  partyId: string | null;
  partyCode: string;
  partyName: string;
  currency: string;
  exchangeRate: number;
  availableAmount: number;
  accountId?: string | null;
  accountCode: string;
  accountTitle: string;
  /** Set when the reimbursement cannot be copied yet, e.g. no Employee Payable account is configured. */
  blockedReason?: string;
  journalVoucherNo?: string;
  journalVoucherId?: string;
  remarks?: string | null;
  /** Project of the liquidation JV, else of the Cash Advance (reimbursements). */
  projectId?: string | null;
  projectCode?: string | null;
  projectName?: string | null;
  employeePayableAmount?: number;
  disbursementTypeId?: string;
  disbursementTypeName?: string;
  /** Refund candidates: the Cash Advance Type whose Advance Account the refund credits. */
  cashAdvanceTypeName?: string;
  purpose: "REFUND" | "REIMBURSEMENT";
};

/** A refund returns cash: the receipt uses the company's Cash Payment Type (classification Cash). */
export function mapCashAdvanceRefundCopyRecord(candidate: CashAdvanceSettlementCandidate, cashPaymentType: PaymentTypeRecord | null) {
  return {
    id: `CARF:${candidate.id}`,
    source: "Cash Advance Refund",
    sourceNo: candidate.transactionNo,
    documentDate: candidate.documentDate,
    amount: candidate.availableAmount.toFixed(2),
    partyName: candidate.partyName,
    customerName: candidate.partyName,
    partyCode: candidate.partyCode,
    currency: candidate.currency,
    exchangeRate: String(candidate.exchangeRate),
    accountId: candidate.accountId ?? "",
    accountCode: candidate.accountCode,
    accountTitle: candidate.accountTitle,
    // Collection Type is the Cash Advance Type; the account is that Type's Advance Account.
    collectionType: candidate.cashAdvanceTypeName?.trim() || "",
    particulars: candidate.remarks?.trim() ? candidate.remarks : `Return of unused Cash Advance ${candidate.transactionNo}`,
    remarks: candidate.remarks?.trim() ? candidate.remarks : `Refund of Cash Advance ${candidate.transactionNo}`,
    paymentType: cashPaymentType?.paymentType ?? "",
    paymentId: cashPaymentType?.id ?? "",
    paymentClassification: "Cash",
    cashAdvanceRefundNo: candidate.transactionNo,
    cashAdvanceRefundId: candidate.id,
  };
}

export async function fetchCashAdvanceSettlementCandidates(
  purpose: CashAdvanceSettlementCandidate["purpose"],
  branchUnitId?: number | null,
  documentType?: "AR" | "CR" | "OR" | "CV" | "DV",
): Promise<CashAdvanceSettlementCandidate[]> {
  const response = await ApiClient.get<{ records: CashAdvanceSettlementCandidate[] }>(
    "/cash-disbursement/cash-advance/settlement/candidates",
    { params: { purpose, branchUnitId: branchUnitId ?? undefined, documentType } },
  );
  return response.data.records;
}

type CashAdvanceApiOptions = {
  branchUnitId?: number;
  /** Submitter confirmed the over-limit warning (allow-with-warning policy). */
  overLimitAcknowledged?: boolean;
};

export async function fetchCashAdvanceList(params?: FetchCashAdvanceListParams): Promise<FetchCashAdvanceListResponse> {
  const response = (await cashAdvanceControllerFindAllV1({
    ...params,
    status: params?.status && params.status !== "all" && params.status !== "All" ? (mapCashAdvanceStatusToApi(params.status) as UpdateCashAdvanceStatusDtoStatus) : undefined,
  })) as unknown as FetchCashAdvanceListResponse;

  return {
    ...response,
    data: (response.data || []).map(mapCashAdvanceRecordFromApi),
  };
}

export async function fetchCashAdvancePartyOptions() {
  const options = await fetchPartyLookupOptions({ detail: "complete" });

  return options.map((party) => {
    return {
      name: party.partyName,
      label: party.partyCode,
      value: party.partyId,
      partyId: party.partyId,
      partyCode: party.partyCode,
      partyName: party.partyName,
      email: party.email,
      partyTypes: party.partyTypes,
      cashAdvanceLimit: String(party.cashAdvanceLimit ?? ""),
      totalCashAdvance: String(party.totalCashAdvance ?? "0.00"),
      availableCashAdvance: String(party.availableCashAdvance ?? ""),
      defaultResponsibilityCenterName: party.defaultResponsibilityCenterName ?? "",
      defaultPaymentTypeId: party.defaultPaymentTypeId,
      defaultPaymentTypeName: party.defaultPaymentTypeName,
      defaultBankAccountId: party.defaultBankAccountId,
      defaultBank: party.defaultBank,
      defaultBankAccountNo: party.defaultBankAccountNo,
    };
  });
}

/** Active posting Chart of Accounts entries a Cash Advance Type can use as its Advance Account. */
export async function fetchCashAdvanceAdvanceAccountOptions() {
  const { options } = (await ApiClient.get<{ options: { accountId: string; accountCode: string; accountTitle: string }[] }>("/maintenance/cash-advance-type/advance-accounts")).data;
  return options.map((option) => ({ ...option, name: option.accountTitle, label: option.accountCode, value: option.accountId }));
}

export async function fetchCashAdvanceResponsibilityCenters() {
  const centers = await fetchResponsibilityCenterLookupOptions();

  const isProject = (center: { category?: string; typeName?: string; name?: string }) =>
    center.category?.toLowerCase() === "project" ||
    center.typeName?.toLowerCase().includes("project") ||
    center.name?.toLowerCase().includes("project");

  const costCenters = centers
    .filter((center) => !isProject(center))
    .map((center) => ({
      name: center.name,
      label: center.code,
      value: center.centerId,
      id: center.centerId,
      code: center.code,
      typeName: center.typeName,
    }));

  const projects = centers
    .filter((center) => isProject(center))
    .map((center) => ({
      name: center.name,
      label: center.code,
      value: center.centerId,
      id: center.centerId,
      code: center.code,
      typeName: center.typeName,
    }));

  return { costCenters, projects };
}

export async function fetchNextCashAdvanceTransactionNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumberPreview("CA", branchUnitId);
}

export async function fetchCashAdvanceCopyFromCandidates(query: {
  branchUnitId?: number | null;
  partyCode?: string;
  partyName?: string;
  search?: string;
  target: "cash-voucher" | "disbursement-voucher";
}): Promise<CashAdvanceCopyFromCandidate[]> {
  const fetchPage = (page: number) => cashAdvanceControllerFindCopyFromCandidatesV1(cleanCopyFromQueryParams({
    branchUnitId: query.branchUnitId ?? undefined,
    limit: 100,
    page,
    partyCode: query.partyCode,
    partyName: query.partyName,
    search: query.search,
    target: query.target,
  }) as CashAdvanceControllerFindCopyFromCandidatesV1Params);
  // Every advance with a releasable amount is a candidate, not only the first page.
  const firstPage = await fetchPage(1);
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.pagination.totalPages - 1) }, (_, index) => fetchPage(index + 2)),
  );
  return [...firstPage.records, ...remainingPages.flatMap((page) => page.records)];
}

export async function fetchCashAdvanceById(id: string): Promise<CashAdvanceRecord> {
  const response = (await cashAdvanceControllerFindOneV1(id)) as unknown as CashAdvanceSingleResponseDto;
  return mapCashAdvanceResponseFromApi(response);
}

export async function updateCashAdvanceActualEventDate(id: string, eventDate: string): Promise<CashAdvanceRecord> {
  const response = await ApiClient.put<{ data: Record<string, unknown> }>(`/cash-disbursement/cash-advance/${id}/event-date`, { eventDate });
  return mapCashAdvanceResponseFromApi(response.data);
}

export async function createCashAdvanceApi(
  values: CashAdvanceFormValues,
  options?: CashAdvanceApiOptions,
): Promise<CashAdvanceRecord> {
  const payload = mapCashAdvanceValuesToApi(values, options) as unknown as CreateCashAdvanceDto;
  const response = (await cashAdvanceControllerCreateV1(payload)) as unknown as CashAdvanceSingleResponseDto;
  return mapCashAdvanceResponseFromApi(response);
}

export async function updateCashAdvanceApi(
  id: string,
  values: CashAdvanceFormValues,
  options?: CashAdvanceApiOptions,
): Promise<CashAdvanceRecord> {
  const payload = mapCashAdvanceValuesToApi(values, options) as unknown as UpdateCashAdvanceDto;
  const response = (await cashAdvanceControllerUpdateV1(id, payload)) as unknown as CashAdvanceSingleResponseDto;
  return mapCashAdvanceResponseFromApi(response);
}

/** Quick Entry: one draft Cash Advance per entry, all-or-nothing. Errors are prefixed with "Row N:". */
export async function createCashAdvanceQuickEntryApi(
  entries: CreateCashAdvanceDto[],
  options?: CashAdvanceApiOptions,
): Promise<string[]> {
  const payload: CreateCashAdvanceQuickEntryDto = { branchUnitId: options?.branchUnitId, entries };
  const response = await cashAdvanceControllerCreateQuickEntryV1(payload);
  return (response as unknown as { transactionNos?: string[] }).transactionNos ?? [];
}

export async function deleteCashAdvanceApi(id: string): Promise<void> {
  await cashAdvanceControllerRemoveV1(id);
}

export async function submitCashAdvanceApprovalApi(id: string): Promise<CashAdvanceRecord> {
  const response = (await cashAdvanceControllerSubmitApprovalV1(id)) as unknown as CashAdvanceSingleResponseDto;
  return mapCashAdvanceResponseFromApi(response);
}

export async function updateCashAdvanceStatusApi(
  id: string,
  status: CashAdvanceStatus,
  reason?: string,
  overLimitAcknowledged?: boolean,
): Promise<CashAdvanceRecord> {
  const response = (await cashAdvanceControllerUpdateStatusV1(id, {
    status: mapCashAdvanceStatusToApi(status) as UpdateCashAdvanceStatusDtoStatus,
    reason,
    ...(overLimitAcknowledged ? { overLimitAcknowledged } : {}),
  })) as unknown as CashAdvanceSingleResponseDto;
  return mapCashAdvanceResponseFromApi(response);
}

function mapCashAdvanceValuesToApi(values: CashAdvanceFormValues, options?: CashAdvanceApiOptions) {
  return {
    accountCode: values.accountCode,
    accountTitle: values.accountTitle,
    disbursementTypeId: values.disbursementTypeId || undefined,
    accountingEntries: values.accountingEntries.map((entry) => ({
      id: entry.id,
      accountCode: entry.accountCode,
      accountTitle: entry.accountTitle,
      debit: entry.debit,
      credit: entry.credit,
      partyCode: entry.partyCode,
      partyName: entry.partyName,
      particulars: withCashAdvanceRemarksFallback(entry, values.remarks).particulars,
      responsibilityCenter: entry.responsibilityCenter,
    })),
    branchUnitId: options?.branchUnitId,
    costCenter: values.costCenter,
    currency: values.currency,
    documentDate: values.documentDate,
    cashAdvanceTypeId: values.cashAdvanceTypeId || undefined,
    expectedEventDate: values.expectedEventDate || undefined,
    expectedEventAt: values.expectedEventAt || undefined,
    liquidationDueDate: values.liquidationDueDate || undefined,
    liquidationTermId: values.liquidationTermId,
    dateNeededAt: values.dateNeededAt || undefined,
    exchangeRate: values.exchangeRate,
    // Advance Recipient (employee accountable for the funds) and Requestor.
    partyCode: values.partyCode,
    partyName: values.partyName,
    requestorCode: values.requestorCode,
    requestorName: values.requestorName,
    amount: values.amount.replaceAll(",", "").trim() || "0",
    particulars: withCashAdvanceRemarksFallback({ particulars: values.particulars }, values.remarks).particulars,
    responsibilityCenter: values.responsibilityCenter,
    paymentMethod: values.paymentMethod,
    fromBankId: values.fromBankId,
    fromAccountNo: values.fromAccountNo,
    toBank: values.toBank,
    toAccountNo: values.toAccountNo,
    projectCode: values.projectCode,
    projectName: values.projectName,
    projectRef: values.projectName,
    remarks: values.remarks.trim(),
    status: mapCashAdvanceStatusToApi(values.status),
    transNo: values.transNo,
    ...(options?.overLimitAcknowledged ? { overLimitAcknowledged: true } : {}),
  };
}

function mapCashAdvanceResponseFromApi(response: unknown): CashAdvanceRecord {
  const data = (response && typeof response === "object" && "data" in response)
    ? (response as { data: Record<string, unknown> }).data
    : (response as Record<string, unknown>);
  return mapCashAdvanceRecordFromApi(data);
}

function mapCashAdvanceRecordFromApi(rawRecord: Record<string, unknown>): CashAdvanceRecord {
  const record = rawRecord as Partial<CashAdvanceRecord> & Record<string, unknown>;
  const projectName = (record.projectName as string | undefined) ?? (record.projectRef as string | undefined) ?? "";
  const projectRef = (record.projectName as string | undefined) ?? (record.projectRef as string | undefined) ?? "";
  const formValues = record.formValues as CashAdvanceFormValues | undefined;

  return {
    id: String(record.id ?? ""),
    approvalAmountEnabled: record.approvalAmountEnabled === true,
    transNo: String(record.transactionNo ?? record.transNo ?? ""),
    documentDate: String(record.documentDate ?? ""),
    cashAdvanceTypeId: String(record.cashAdvanceTypeId ?? formValues?.cashAdvanceTypeId ?? ""),
    cashAdvanceTypeName: String(record.cashAdvanceTypeName ?? ""),
    expectedEventDate: String(record.expectedEventDate ?? formValues?.expectedEventDate ?? ""),
    actualEventDate: String(record.actualEventDate ?? formValues?.actualEventDate ?? ""),
    expectedEventAt: String(record.expectedEventAt ?? formValues?.expectedEventAt ?? ""),
    actualEventAt: String(record.actualEventAt ?? formValues?.actualEventAt ?? ""),
    liquidationDueDate: String(record.liquidationDueDate ?? formValues?.liquidationDueDate ?? ""),
    liquidationDueAt: String(record.liquidationDueAt ?? formValues?.liquidationDueAt ?? ""),
    releasedAt: String(record.releasedAt ?? ""),
    dueDateBasis: String(record.dueDateBasis ?? ""),
    liquidationTermId: String(record.liquidationTermId ?? formValues?.liquidationTermId ?? ""),
    liquidationTermName: String(record.liquidationTermName ?? formValues?.liquidationTermName ?? ""),
    dateNeededAt: String(record.dateNeededAt ?? formValues?.dateNeededAt ?? ""),
    partyCode: String(record.partyCode ?? ""),
    partyName: String(record.partyName ?? ""),
    requestorCode: String(record.requestorCode ?? ""),
    requestorName: String(record.requestorName ?? ""),
    particulars: String(record.particulars ?? ""),
    approvedAmount: record.approvedAmount == null ? null : String(record.approvedAmount),
    paymentMethod: String(record.paymentMethod ?? formValues?.paymentMethod ?? ""),
    fromBankId: String(record.fromBankId ?? formValues?.fromBankId ?? ""),
    fromAccountNo: String(record.fromAccountNo ?? formValues?.fromAccountNo ?? ""),
    toBank: String(record.toBank ?? formValues?.toBank ?? ""),
    toAccountNo: String(record.toAccountNo ?? formValues?.toAccountNo ?? ""),
    projectCode: record.projectCode ? String(record.projectCode) : undefined,
    projectName,
    projectRef,
    accountCode: String(record.accountCode ?? ""),
    accountTitle: String(record.accountTitle ?? ""),
    disbursementTypeId: String(record.disbursementTypeId ?? ""),
    costCenter: String(record.costCenter ?? ""),
    currency: String(record.currency ?? formValues?.currency ?? "PHP"),
    exchangeRate: (record.exchangeRate as string | number | undefined) ?? formValues?.exchangeRate ?? "1.00",
    amount: typeof record.amount === "number" ? record.amount : Number(record.amount ?? 0),
    remarks: String(record.remarks ?? ""),
    formValues: formValues
      ? {
          ...formValues,
          projectName: formValues.projectName ?? formValues.projectRef ?? "",
          projectRef: formValues.projectName ?? formValues.projectRef ?? "",
          status: mapCashAdvanceStatusFromApi(formValues.status),
        }
      : undefined,
    status: mapCashAdvanceStatusFromApi(String(record.status ?? "")),
    displayStatus: record.displayStatus ? String(record.displayStatus) : undefined,
    hasActiveVoucherUsage: record.hasActiveVoucherUsage === true,
    limitEvaluation: (record.limitEvaluation as CashAdvanceRecord["limitEvaluation"]) ?? null,
    liquidationProgress: record.liquidationProgress ? String(record.liquidationProgress) : undefined,
    settlementStatus: record.settlementStatus ? String(record.settlementStatus) : undefined,
    settlementOutstanding: record.settlementOutstanding == null ? null : String(record.settlementOutstanding),
    canManuallyClose: record.canManuallyClose === true,
    createdAt: record.createdAt ? String(record.createdAt) : undefined,
    createdBy: record.createdBy ? String(record.createdBy) : undefined,
    updatedAt: record.updatedAt ? String(record.updatedAt) : undefined,
    updatedBy: record.updatedBy ? String(record.updatedBy) : undefined,
  };
}

function mapCashAdvanceStatusFromApi(status: string): CashAdvanceStatus {
  const statusMap: Record<string, CashAdvanceStatus> = {
    APPROVED: "Saved",
    CANCELLED: "Cancelled",
    CLOSED: "Closed",
    DISAPPROVED: "Disapproved",
    DRAFT: "Draft",
    FOR_APPROVAL: "For Approval",
    POSTED: "Saved",
    Posted: "Saved",
  };

  return statusMap[status] ?? (status as CashAdvanceStatus);
}

function mapCashAdvanceStatusToApi(status: string): ApiCashAdvanceStatus {
  const statusMap: Record<string, ApiCashAdvanceStatus> = {
    Cancelled: "CANCELLED",
    Closed: "CLOSED",
    Disapproved: "DISAPPROVED",
    Draft: "DRAFT",
    "For Approval": "FOR_APPROVAL",
    Open: "DRAFT",
    Saved: "POSTED",
  };

  return statusMap[status] ?? (status as ApiCashAdvanceStatus);
}

/** Backend source of truth for both limit balances (same rules as the submission check). */
export async function fetchCashAdvanceEmployeeBalances(query: {
  partyCodes: string[];
  cashAdvanceTypeId?: string;
  branchUnitId?: number | null;
  excludeId?: string;
}): Promise<CashAdvanceEmployeeLimitBalances[]> {
  if (!query.partyCodes.length) return [];
  const response = await cashAdvanceControllerEmployeeBalancesV1({
    partyCodes: query.partyCodes.join(","),
    ...(query.cashAdvanceTypeId ? { cashAdvanceTypeId: query.cashAdvanceTypeId } : {}),
    ...(query.branchUnitId ? { branchUnitId: String(query.branchUnitId) } : {}),
    ...(query.excludeId ? { excludeId: query.excludeId } : {}),
  });
  return response.records.map((record) => ({
    partyCode: record.partyCode,
    baseCurrencyCode: record.baseCurrencyCode,
    employee: record.employee,
    type: record.type,
    maximumAvailable: record.maximumAvailable ?? null,
    restrictingLimit: record.restrictingLimit ?? null,
    overLimitSubmission: record.overLimitSubmission,
    hasActiveAdvance: record.hasActiveAdvance,
  }));
}

export const CashAdvanceLimitErrorCodes = {
  exceeded: "CASH_ADVANCE_LIMIT_EXCEEDED",
  acknowledgementRequired: "CASH_ADVANCE_LIMIT_ACKNOWLEDGEMENT_REQUIRED",
  approvalWorkflowRequired: "CASH_ADVANCE_LIMIT_APPROVAL_REQUIRED",
} as const;

/** Structured limit rejection from the submission endpoints; null for any other error. */
export function getCashAdvanceLimitError(error: unknown): { code: string; message: string } | null {
  // ApiClient wraps Axios errors in ApiClientError and keeps the response body in `data`.
  const body = error instanceof ApiClientError ? error.data : axios.isAxiosError(error) ? error.response?.data : undefined;
  const { code, message } = (body && typeof body === "object" ? body : {}) as { code?: unknown; message?: unknown };
  if (typeof code !== "string" || !Object.values(CashAdvanceLimitErrorCodes).some((known) => known === code)) return null;
  return { code, message: typeof message === "string" ? message : "" };
}
