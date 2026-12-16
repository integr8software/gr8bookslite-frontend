import {
  debitMemoControllerCreateV1,
  debitMemoControllerFindAllV1,
  debitMemoControllerFindLookupOptionsV1,
  debitMemoControllerFindOneV1,
  debitMemoControllerSuggestTransactionNumberV1,
  debitMemoControllerUpdateStatusV1,
  debitMemoControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/debit-memo/debit-memo";
import type {
  CreateDebitMemoDto,
  DebitMemoControllerFindAllV1Params,
  DebitMemoControllerFindAllV1SortBy,
  DebitMemoControllerFindAllV1SortDirection,
  DebitMemoControllerFindAllV1Status,
  UpdateDebitMemoDto,
  UpdateDebitMemoStatusDto,
  UpdateDebitMemoStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  DebitMemoAccountingEntry,
  DebitMemoRecord,
  DebitMemoStatistics,
  DebitMemoStatus,
} from "@gr8books/frontend/products/books/types/general-journal/debit-memo/DebitMemoTypes";

export type DebitMemoListQuery = {
  amountFrom?: number | null;
  amountTo?: number | null;
  branchUnitId?: number | null;
  documentDateFrom?: string | null;
  documentDateTo?: string | null;
  limit?: number;
  page?: number;
  search?: string | null;
  sortBy?: "transactionNo" | "documentDate" | "totalAmount" | "status";
  sortDirection?: "asc" | "desc";
  status?: DebitMemoStatus | "all" | null;
};

export type DebitMemoPermissions = {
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

export type DebitMemoListData = {
  pagination: {
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  };
  permissions: DebitMemoPermissions;
  records: DebitMemoRecord[];
  statistics: DebitMemoStatistics;
};

export type DebitMemoNumberSuggestion = {
  branchUnitId: number;
  inputMode: "AUTO" | "MANUAL";
  moduleCode: string;
  sequenceId: number;
  transactionNo: string;
};

export type DebitMemoLookups = {
  accounts: Array<{
    accountCode: string;
    accountTitle: string;
    id: string;
    isPostingAccount: boolean;
  }>;
  parties: Array<{
    id: string;
    partyCodeNo: string;
    partyName: string;
    tradeName?: string | null;
  }>;
  responsibilityCenters: Array<{
    code: string;
    id: string;
    name: string;
  }>;
  taxCodes: Array<{
    atcCode?: string | null;
    id: string;
    name: string;
    rate: number;
    taxType: string;
  }>;
};

type ApiDebitMemoLine = {
  id?: string | number | null;
  lineNumber?: number | null;
  accountCode?: string | null;
  accountCodeSnapshot?: string | null;
  accountTitle?: string | null;
  accountTitleSnapshot?: string | null;
  particulars?: string | null;
  debit?: number | string | null;
  credit?: number | string | null;
  vatType?: string | null;
  atcCode?: string | null;
  partyCode?: string | null;
  partyCodeSnapshot?: string | null;
  partyName?: string | null;
  partyNameSnapshot?: string | null;
  responsibilityCenter?: string | null;
  responsibilityCenterSnapshot?: string | null;
  refNo?: string | null;
};

type ApiDebitMemo = {
  id?: string | number | null;
  transactionNo?: string | null;
  documentDate?: string | Date | null;
  partyCode?: string | null;
  partyCodeSnapshot?: string | null;
  partyName?: string | null;
  partyNameSnapshot?: string | null;
  address?: string | null;
  contactPerson?: string | null;
  contactNo?: string | null;
  rcCode?: string | null;
  rcCodeSnapshot?: string | null;
  rcName?: string | null;
  rcNameSnapshot?: string | null;
  projectCode?: string | null;
  projectName?: string | null;
  projectId?: string | number | null;
  creditDebitTypeId?: string | null;
  debitMemoType?: string | null;
  currency?: string | null;
  currencyCode?: string | null;
  exchangeRate?: number | string | null;
  amount?: number | string | null;
  totalAmount?: number | string | null;
  referenceNo?: string | null;
  remarks?: string | null;
  status?: string | null;
  branchUnitId?: number | null;
  lines?: ApiDebitMemoLine[] | null;
  details?: ApiDebitMemoLine[] | null;
  accountingEntries?: ApiDebitMemoLine[] | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

type ApiDebitMemoListResponse = {
  items?: ApiDebitMemo[];
  meta?: {
    limit?: number;
    page?: number;
    totalRecords?: number;
    totalPages?: number;
  };
  permissions?: DebitMemoPermissions;
};

type ApiDebitMemoDetailResponse = {
  memo?: ApiDebitMemo;
} | ApiDebitMemo;

const StatusToBackendMap: Record<DebitMemoStatus, UpdateDebitMemoStatusDtoStatus> = {
  Cancelled: "CANCELLED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

export const StatusFromBackendMap: Record<string, DebitMemoStatus> = {
  CANCELLED: "Cancelled",
  DISAPPROVED: "Disapproved",
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
  Cancelled: "Cancelled",
  Disapproved: "Disapproved",
  Draft: "Draft",
  "For Approval": "For Approval",
  Posted: "Posted",
};

export async function fetchDebitMemos(query: DebitMemoListQuery = {}): Promise<DebitMemoListData> {
  const params: DebitMemoControllerFindAllV1Params = {
    amountFrom: query.amountFrom ?? undefined,
    amountTo: query.amountTo ?? undefined,
    branchUnitId: query.branchUnitId ?? undefined,
    documentDateFrom: query.documentDateFrom ?? undefined,
    documentDateTo: query.documentDateTo ?? undefined,
    limit: query.limit ?? 500,
    page: query.page ?? 1,
    search: query.search ?? undefined,
    sortBy: query.sortBy as DebitMemoControllerFindAllV1SortBy,
    sortDirection: query.sortDirection as DebitMemoControllerFindAllV1SortDirection,
    status: query.status && query.status !== "all" ? (StatusToBackendMap[query.status] as DebitMemoControllerFindAllV1Status) : undefined,
  };

  const response = (await debitMemoControllerFindAllV1(params)) as unknown as ApiDebitMemoListResponse;
  const items = response?.items ?? [];
  const records = items.map(mapApiMemoToRecord);

  const statistics: DebitMemoStatistics = {
    cancelledVouchers: records.filter((r) => r.status === "Cancelled").length,
    disapprovedVouchers: records.filter((r) => r.status === "Disapproved").length,
    draftVouchers: records.filter((r) => r.status === "Draft").length,
    forApprovalVouchers: records.filter((r) => r.status === "For Approval").length,
    postedVouchers: records.filter((r) => r.status === "Posted").length,
    totalVouchers: response?.meta?.totalRecords ?? records.length,
  };

  return {
    pagination: {
      limit: response?.meta?.limit ?? 500,
      page: response?.meta?.page ?? 1,
      total: response?.meta?.totalRecords ?? records.length,
      totalPages: response?.meta?.totalPages ?? 1,
    },
    permissions: response?.permissions ?? {
      canApprove: false,
      canCancel: false,
      canCreate: false,
      canDisapprove: false,
      canExport: false,
      canPost: false,
      canSubmitForApproval: false,
      canUncancel: false,
      canUpdate: false,
      canView: false,
    },
    records,
    statistics,
  };
}

export async function fetchDebitMemo(id: string, branchUnitId?: number | null): Promise<DebitMemoRecord> {
  const response = (await debitMemoControllerFindOneV1(id, { branchUnitId: branchUnitId ?? undefined })) as unknown as ApiDebitMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiDebitMemo);
  return mapApiMemoToRecord(memo);
}

export async function fetchDebitMemoNumberSuggestion(branchUnitId?: number | null): Promise<DebitMemoNumberSuggestion> {
  const response = (await debitMemoControllerSuggestTransactionNumberV1({ branchUnitId: branchUnitId ?? undefined })) as unknown as DebitMemoNumberSuggestion;
  return response;
}

export async function fetchDebitMemoLookups(): Promise<DebitMemoLookups> {
  const response = (await debitMemoControllerFindLookupOptionsV1()) as unknown as Partial<DebitMemoLookups>;
  return {
    accounts: response?.accounts ?? [],
    parties: response?.parties ?? [],
    responsibilityCenters: response?.responsibilityCenters ?? [],
    taxCodes: response?.taxCodes ?? [],
  };
}

export async function createDebitMemo(record: DebitMemoRecord, branchUnitId?: number | null): Promise<DebitMemoRecord> {
  const dto: CreateDebitMemoDto = {
    branchUnitId: branchUnitId ?? record.branchUnitId ?? undefined,
    currencyCode: record.currency,
    creditDebitTypeId: record.creditDebitTypeId,
    documentDate: record.documentDate,
    exchangeRate: record.exchangeRate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    projectId: record.projectId || undefined,
    rcCode: record.rcCode || undefined,
    rcName: record.rcName || undefined,
    remarks: record.remarks || undefined,
    transactionNo: record.transactionNo?.trim() ? record.transactionNo.trim() : undefined,
    lines: (record.accountingEntries || []).map((entry) => ({
      accountCode: entry.accountCode,
      atcCode: entry.atcCode || undefined,
      credit: entry.credit,
      debit: entry.debit,
      lineNumber: entry.lineNumber,
      particulars: entry.particulars || undefined,
      partyCode: entry.partyCode || undefined,
      partyName: entry.partyName || undefined,
      refNo: entry.refNo || undefined,
      responsibilityCenter: entry.responsibilityCenter || undefined,
      vatType: entry.vatType || undefined,
    })),
  };

  const response = (await debitMemoControllerCreateV1(dto)) as unknown as ApiDebitMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiDebitMemo);
  return mapApiMemoToRecord(memo);
}

export async function updateDebitMemo(record: DebitMemoRecord, branchUnitId?: number | null): Promise<DebitMemoRecord> {
  const dto: UpdateDebitMemoDto = {
    branchUnitId: branchUnitId ?? record.branchUnitId ?? undefined,
    currencyCode: record.currency,
    creditDebitTypeId: record.creditDebitTypeId,
    documentDate: record.documentDate,
    exchangeRate: record.exchangeRate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    projectId: record.projectId || undefined,
    rcCode: record.rcCode || undefined,
    rcName: record.rcName || undefined,
    remarks: record.remarks || undefined,
    lines: (record.accountingEntries || []).map((entry) => ({
      accountCode: entry.accountCode,
      atcCode: entry.atcCode || undefined,
      credit: entry.credit,
      debit: entry.debit,
      lineNumber: entry.lineNumber,
      particulars: entry.particulars || undefined,
      partyCode: entry.partyCode || undefined,
      partyName: entry.partyName || undefined,
      refNo: entry.refNo || undefined,
      responsibilityCenter: entry.responsibilityCenter || undefined,
      vatType: entry.vatType || undefined,
    })),
  };

  const response = (await debitMemoControllerUpdateV1(record.id, dto)) as unknown as ApiDebitMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiDebitMemo);
  return mapApiMemoToRecord(memo);
}

export async function updateDebitMemoStatus(input: { recordId: string; status: DebitMemoStatus }): Promise<DebitMemoRecord> {
  const dto: UpdateDebitMemoStatusDto = {
    status: StatusToBackendMap[input.status],
  };

  const response = (await debitMemoControllerUpdateStatusV1(input.recordId, dto)) as unknown as ApiDebitMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiDebitMemo);
  return mapApiMemoToRecord(memo);
}

function mapApiMemoToRecord(memo: ApiDebitMemo): DebitMemoRecord {
  return {
    id: String(memo.id),
    transactionNo: memo.transactionNo ?? "",
    documentDate: memo.documentDate ? String(memo.documentDate).slice(0, 10) : "",
    partyCode: memo.partyCode ?? memo.partyCodeSnapshot ?? "",
    partyName: memo.partyName ?? memo.partyNameSnapshot ?? "",
    address: memo.address ?? "",
    contactPerson: memo.contactPerson ?? "",
    contactNo: memo.contactNo ?? "",
    rcCode: memo.rcCode ?? memo.rcCodeSnapshot ?? "",
    rcName: memo.rcName ?? memo.rcNameSnapshot ?? "",
    projectCode: memo.projectCode ?? "",
    projectName: memo.projectName ?? "",
    projectId: memo.projectId ? String(memo.projectId) : null,
    creditDebitTypeId: memo.creditDebitTypeId ?? "",
    debitMemoType: memo.debitMemoType ?? "",
    currency: memo.currencyCode ?? memo.currency ?? "PHP",
    exchangeRate: Number(memo.exchangeRate ?? 1),
    amount: Number(memo.totalAmount ?? memo.amount ?? 0),
    referenceNo: memo.referenceNo ?? "",
    remarks: memo.remarks ?? "",
    status: StatusFromBackendMap[memo.status ?? ""] ?? "Draft",
    branchUnitId: memo.branchUnitId ?? undefined,
    accountingEntries: (memo.lines || memo.details || memo.accountingEntries || []).map((detail: ApiDebitMemoLine, index: number): DebitMemoAccountingEntry => ({
      id: String(detail.id ?? `dm-entry-${index}`),
      lineNumber: detail.lineNumber ?? index + 1,
      accountCode: detail.accountCodeSnapshot ?? detail.accountCode ?? "",
      accountTitle: detail.accountTitleSnapshot ?? detail.accountTitle ?? "",
      particulars: detail.particulars ?? "",
      debit: Number(detail.debit ?? 0),
      credit: Number(detail.credit ?? 0),
      vatType: detail.vatType ?? "",
      atcCode: detail.atcCode ?? "",
      partyCode: detail.partyCodeSnapshot ?? detail.partyCode ?? "",
      partyName: detail.partyNameSnapshot ?? detail.partyName ?? "",
      responsibilityCenter: detail.responsibilityCenterSnapshot ?? detail.responsibilityCenter ?? "",
      refNo: detail.refNo ?? "",
    })),
    createdAt: memo.createdAt ? String(memo.createdAt) : new Date().toISOString(),
    updatedAt: memo.updatedAt ? String(memo.updatedAt) : new Date().toISOString(),
  };
}
