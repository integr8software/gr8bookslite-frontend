import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import {
  journalVoucherControllerFindCopyFromCandidatesV1,
} from "@gr8books/frontend/shared/generated/api/journal-voucher/journal-voucher";
import type {
  JournalVoucherControllerFindAllV1Params,
  JournalVoucherControllerFindCopyFromCandidatesV1Params,
  JournalVoucherCopyFromCandidateDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  JournalVoucherLookups,
  JournalVoucherRecord,
  JournalVoucherStatus,
  JournalVoucherLookupAccount,
  JournalVoucherStatistics,
  JournalVoucherMaintenanceType,
  JournalVoucherSourceDetail,
  JournalVoucherAuditEvent,
  JournalVoucherPaymentSourceUsage,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

export type JournalVoucherListQuery = {
  sourceVoucherId?: string;
  sourceVoucherKind?: JournalVoucherControllerFindAllV1Params["sourceVoucherKind"];
  sourceVoucherNo?: JournalVoucherControllerFindAllV1Params["sourceVoucherNo"];
  amountFrom?: number | null;
  amountTo?: number | null;
  branchUnitId?: number | null;
  documentDateFrom?: string | null;
  documentDateTo?: string | null;
  limit?: number;
  page?: number;
  search?: string | null;
  sortBy?: "transactionNo" | "documentDate" | "totalDebit" | "totalCredit" | "currencyCode" | "status" | "createdAt" | "updatedAt";
  sortDirection?: "asc" | "desc";
  status?: JournalVoucherStatus | "all" | null;
};

export type JournalVoucherPermissions = {
  canApprove: boolean;
  canCancel: boolean;
  canCreate: boolean;
  canDisapprove: boolean;
  canExport: boolean;
  canPost: boolean;
  canSubmitForApproval: boolean;
  canUncancel: boolean;
  canUpdate: boolean;
  canView: boolean;
};

export type JournalVoucherListData = {
  pagination: {
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  };
  permissions: JournalVoucherPermissions;
  records: JournalVoucherRecord[];
  statistics: JournalVoucherStatistics;
};

export type JournalVoucherCopyFromCandidate = JournalVoucherCopyFromCandidateDto;

export type JournalVoucherCopyFromTarget =
  | "official-receipt"
  | "acknowledgement-receipt"
  | "accounts-payable-voucher"
  | "cash-voucher"
  | "disbursement-voucher";

type ApiJournalVoucherStatus = "DRAFT" | "FOR_APPROVAL" | "POSTED" | "DISAPPROVED" | "CANCELLED";

type ApiJournalVoucherLine = {
  accountCode: string;
  accountId?: string | null;
  accountTitle: string;
  atcCode?: string | null;
  credit: number | string;
  debit: number | string;
  id: string;
  lineNumber: number;
  particulars?: string | null;
  partyCode?: string | null;
  partyName?: string | null;
  refNo?: string | null;
  responsibilityCenter?: string | null;
  responsibilityCenterId?: string | null;
  vatType?: string | null;
};

type ApiJournalVoucherListItem = {
  branchUnitId: number;
  createdBy?: string | null;
  createdAt: string;
  currencyCode: string;
  documentDate: string;
  exchangeRate: number | string;
  id: string;
  remarks?: string | null;
  status: ApiJournalVoucherStatus;
  totalCredit: number | string;
  totalDebit: number | string;
  transactionNo: string;
  temporaryId?: string | null;
  updatedBy?: string | null;
  updatedAt: string;
};

type ApiJournalVoucher = ApiJournalVoucherListItem & {
  pcfRfCountSheetId?: string | null;
  projectId?: string | null;
  projectCode?: string | null;
  projectName?: string | null;
  submittedBy?: string | null;
  submittedAt?: string | null;
  postedBy?: string | null;
  postedAt?: string | null;
  disapprovedBy?: string | null;
  disapprovedAt?: string | null;
  cancelledBy?: string | null;
  cancelledAt?: string | null;
  cvId?: string | null;
  dvId?: string | null;
  companyId: number;
  attachments?: TransactionAttachment[];
  lines: ApiJournalVoucherLine[];
  sourceDetails?: JournalVoucherSourceDetail[];
};

type ApiJournalVoucherListResponse = {
  pagination: JournalVoucherListData["pagination"];
  permissions: JournalVoucherPermissions;
  statistics: Partial<JournalVoucherStatistics>;
  vouchers: ApiJournalVoucherListItem[];
};

type ApiJournalVoucherResponse = {
  message?: string;
  permissions: JournalVoucherPermissions;
  voucher: ApiJournalVoucher;
};

const JournalVoucherApiPath = "/general-journal/journal-voucher";

export async function fetchJournalVoucherPaymentSourceUsage(branchUnitId?: number | null): Promise<JournalVoucherPaymentSourceUsage[]> {
  const response = await ApiClient.get<JournalVoucherPaymentSourceUsage[]>(`${JournalVoucherApiPath}/payment-voucher-usage`, {
    params: { branchUnitId: branchUnitId ?? undefined },
  });
  return response.data;
}

export async function fetchJournalVoucherAuditTrail(id: string, includeAll = false): Promise<{ events: JournalVoucherAuditEvent[]; total: number }> {
  const response = await ApiClient.get<{ events: JournalVoucherAuditEvent[]; total: number }>(
    `${JournalVoucherApiPath}/${encodeURIComponent(id)}/audit-trail`,
    { params: includeAll ? { all: true } : undefined },
  );
  return response.data;
}

export async function recordJournalVoucherView(id: string, mode: "edit" | "view") {
  await ApiClient.post(`${JournalVoucherApiPath}/${encodeURIComponent(id)}/view`, undefined, { params: { mode } });
}

const StatusFromApi: Record<ApiJournalVoucherStatus, JournalVoucherStatus> = {
  CANCELLED: "Cancelled",
  DISAPPROVED: "Disapproved",
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
};

const StatusToApi: Record<JournalVoucherStatus, ApiJournalVoucherStatus> = {
  Cancelled: "CANCELLED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

export async function fetchJournalVouchers(query: JournalVoucherListQuery = {}): Promise<JournalVoucherListData> {
  const response = await ApiClient.get<ApiJournalVoucherListResponse>(JournalVoucherApiPath, {
    params: cleanQueryParams({
      amountFrom: query.amountFrom,
      amountTo: query.amountTo,
      branchUnitId: query.branchUnitId,
      documentDateFrom: query.documentDateFrom,
      documentDateTo: query.documentDateTo,
      limit: query.limit ?? 500,
      page: query.page ?? 1,
      search: query.search,
      sourceVoucherKind: query.sourceVoucherKind,
      sourceVoucherId: query.sourceVoucherId,
      sourceVoucherNo: query.sourceVoucherNo,
      sortBy: query.sortBy ?? "documentDate",
      sortDirection: query.sortDirection ?? "desc",
      status: query.status && query.status !== "all" ? mapStatusToApi(query.status) : undefined,
    }),
  });

  return {
    pagination: response.data.pagination,
    permissions: response.data.permissions,
    records: response.data.vouchers.map(mapApiJournalVoucherListItem),
    statistics: {
      cancelledVouchers: response.data.statistics.cancelledVouchers ?? 0,
      disapprovedVouchers: response.data.statistics.disapprovedVouchers ?? 0,
      draftVouchers: response.data.statistics.draftVouchers ?? 0,
      forApprovalVouchers: response.data.statistics.forApprovalVouchers ?? 0,
      postedVouchers: response.data.statistics.postedVouchers ?? 0,
      totalVouchers: response.data.statistics.totalVouchers ?? 0,
    },
  };
}

export async function fetchJournalVoucher(id: string, branchUnitId?: number | null): Promise<JournalVoucherRecord> {
  const response = await ApiClient.get<ApiJournalVoucherResponse>(`${JournalVoucherApiPath}/${id}`, {
    params: cleanQueryParams({ branchUnitId }),
  });

  return mapApiJournalVoucher(response.data.voucher);
}

export async function fetchJournalVoucherLookups(): Promise<JournalVoucherLookups> {
  const response = await ApiClient.get<Partial<JournalVoucherLookups> & { accounts: JournalVoucherLookupAccount[] }>(
    `${JournalVoucherApiPath}/lookups`,
  );

  return {
    accounts: response.data.accounts,
    parties: response.data.parties ?? [],
    responsibilityCenters: response.data.responsibilityCenters ?? [],
    taxCodes: response.data.taxCodes ?? [],
    cashAdvanceEmployeePayableAccountId: response.data.cashAdvanceEmployeePayableAccountId ?? null,
  };
}

export async function fetchJournalVoucherMaintenanceTypes(): Promise<JournalVoucherMaintenanceType[]> {
  const response = await ApiClient.get<{ options: JournalVoucherMaintenanceType[] }>(`${JournalVoucherApiPath}/maintenance-types`);
  return response.data.options;
}

export async function fetchJournalVoucherCopyFromCandidates(query: {
  branchUnitId?: number | null;
  partyCode?: string | null;
  partyName?: string | null;
  target: JournalVoucherCopyFromTarget;
}): Promise<JournalVoucherCopyFromCandidate[]> {
  const fetchPage = (page: number) => journalVoucherControllerFindCopyFromCandidatesV1(
    cleanQueryParams({
      branchUnitId: query.branchUnitId,
      limit: 100,
      page,
      partyCode: query.partyCode,
      partyName: query.partyName,
      target: query.target,
    }) as JournalVoucherControllerFindCopyFromCandidatesV1Params,
  );
  // The backend drops fully used lines after paging, so read every page to list all available lines.
  const firstPage = await fetchPage(1);
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, firstPage.pagination.totalPages - 1) }, (_, index) => fetchPage(index + 2)),
  );
  return [...firstPage.records, ...remainingPages.flatMap((page) => page.records)];
}

export async function createJournalVoucher(record: JournalVoucherRecord, branchUnitId?: number | null) {
  const response = await ApiClient.post<ApiJournalVoucherResponse>(JournalVoucherApiPath, toApiJournalVoucherPayload(record, branchUnitId));

  return mapApiJournalVoucher(response.data.voucher);
}

export async function updateJournalVoucher(record: JournalVoucherRecord, branchUnitId?: number | null) {
  const response = await ApiClient.patch<ApiJournalVoucherResponse>(
    `${JournalVoucherApiPath}/${record.id}`,
    toApiJournalVoucherPayload(record, branchUnitId),
  );

  return mapApiJournalVoucher(response.data.voucher);
}

export async function updateJournalVoucherStatus(input: { recordId: string; status: JournalVoucherStatus }) {
  const response = await ApiClient.patch<ApiJournalVoucherResponse>(`${JournalVoucherApiPath}/${input.recordId}/status`, {
    status: mapStatusToApi(input.status),
  });

  return mapApiJournalVoucher(response.data.voucher);
}

function mapApiJournalVoucherListItem(voucher: ApiJournalVoucherListItem): JournalVoucherRecord {
  return {
    branchUnitId: voucher.branchUnitId,
    createdBy: voucher.createdBy ?? null,
    createdAt: voucher.createdAt,
    currencyRate: toNumber(voucher.exchangeRate, 1),
    currencyType: voucher.currencyCode,
    documentDate: voucher.documentDate,
    id: voucher.id,
    lines: [],
    sourceDetails: [],
    remarks: voucher.remarks ?? "",
    status: mapStatusFromApi(voucher.status),
    totalCredit: toNumber(voucher.totalCredit),
    totalDebit: toNumber(voucher.totalDebit),
    transactionNo: voucher.transactionNo,
    temporaryId: voucher.temporaryId ?? null,
    updatedBy: voucher.updatedBy ?? null,
    updatedAt: voucher.updatedAt,
  };
}

function mapApiJournalVoucher(voucher: ApiJournalVoucher): JournalVoucherRecord {
  const remarks = voucher.remarks ?? "";

  return {
    pcfRfCountSheetId: voucher.pcfRfCountSheetId,
    branchUnitId: voucher.branchUnitId,
    createdBy: voucher.createdBy ?? null,
    createdAt: voucher.createdAt,
    currencyRate: toNumber(voucher.exchangeRate, 1),
    currencyType: voucher.currencyCode,
    documentDate: voucher.documentDate,
    id: voucher.id,
    cvId: voucher.cvId,
    dvId: voucher.dvId,
    projectCode: voucher.projectCode ?? "",
    projectName: voucher.projectName ?? "",
    lines: voucher.lines.map((line) => ({
      accountCode: line.accountCode,
      accountTitle: line.accountTitle,
      atcCode: line.atcCode ?? "",
      credit: toNumber(line.credit),
      debit: toNumber(line.debit),
      id: line.id,
      lineNumber: line.lineNumber,
      particulars: getParticularsWithRemarksFallback(line.particulars, remarks),
      partyCode: line.partyCode ?? "",
      partyName: line.partyName ?? "",
      refNo: line.refNo ?? "",
      responsibilityCenter: line.responsibilityCenter ?? "",
      vatType: line.vatType ?? "",
    })),
    sourceDetails: voucher.sourceDetails ?? [],
    submittedBy: voucher.submittedBy,
    submittedAt: voucher.submittedAt,
    postedBy: voucher.postedBy,
    postedAt: voucher.postedAt,
    disapprovedBy: voucher.disapprovedBy,
    disapprovedAt: voucher.disapprovedAt,
    cancelledBy: voucher.cancelledBy,
    cancelledAt: voucher.cancelledAt,
    remarks,
    status: mapStatusFromApi(voucher.status),
    totalCredit: toNumber(voucher.totalCredit),
    totalDebit: toNumber(voucher.totalDebit),
    transactionNo: voucher.transactionNo,
    temporaryId: voucher.temporaryId ?? null,
    attachments: voucher.attachments ?? [],
    updatedBy: voucher.updatedBy ?? null,
    updatedAt: voucher.updatedAt,
  };
}

function toApiJournalVoucherPayload(record: JournalVoucherRecord, branchUnitId?: number | null) {
  const remarks = cleanOptional(record.remarks);

  return {
    pcfRfCountSheetId: record.pcfRfCountSheetId ?? null,
    branchUnitId: branchUnitId ?? record.branchUnitId ?? null,
    projectCode: cleanOptional(record.projectCode ?? ""),
    projectName: cleanOptional(record.projectName ?? ""),
    currencyCode: record.currencyType.trim(),
    documentDate: record.documentDate,
    exchangeRate: toNumber(record.currencyRate, 1),
    lines: record.lines.map((line) => ({
      accountCode: line.accountCode.trim(),
      accountTitle: line.accountTitle.trim(),
      atcCode: cleanOptional(line.atcCode),
      credit: toNumber(line.credit),
      debit: toNumber(line.debit),
      lineNumber: line.lineNumber,
      particulars: cleanOptionalWithFallback(line.particulars, remarks),
      partyCode: cleanOptional(line.partyCode),
      partyName: cleanOptional(line.partyName),
      refNo: cleanOptional(line.refNo),
      responsibilityCenter: cleanOptional(line.responsibilityCenter),
      vatType: cleanOptional(line.vatType),
    })),
    sourceDetails: (record.sourceDetails ?? []).map((detail) => {
      // Process identities are local form context; posting resolves saved voucher allocations.
      const payload = { ...detail, atcTreatment: cleanOptional(detail.atcTreatment) ?? "None" };
      delete payload.cashAdvanceId;
      delete payload.cashAdvanceNo;
      return payload;
    }),
    attachments: record.attachments ?? [],
    status: mapStatusToApi(record.status),
    remarks,
    transactionNo: cleanOptional(record.transactionNo),
  };
}

function cleanQueryParams(params: Record<string, number | string | null | undefined>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === "string" && value.trim() === "") return false;
      return true;
    }),
  );
}

function cleanOptional(value?: string | null) {
  const normalized = value?.trim() ?? "";

  return normalized || null;
}

function cleanOptionalWithFallback(value: string | null | undefined, fallback: string | null) {
  return cleanOptional(value) ?? fallback;
}

function getParticularsWithRemarksFallback(particulars: string | null | undefined, remarks: string) {
  const normalizedParticulars = particulars?.trim() ?? "";

  return normalizedParticulars || remarks.trim();
}

function mapStatusFromApi(value: ApiJournalVoucherStatus): JournalVoucherStatus {
  return StatusFromApi[value] ?? (value as JournalVoucherStatus);
}

function mapStatusToApi(value: JournalVoucherStatus): ApiJournalVoucherStatus {
  return StatusToApi[value] ?? (value as ApiJournalVoucherStatus);
}

function toNumber(value: number | string | null | undefined, fallback = 0) {
  const numberValue = Number(value);

  return Number.isFinite(numberValue) ? numberValue : fallback;
}
