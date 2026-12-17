import {
  creditMemoControllerCreateV1,
  creditMemoControllerFindAllV1,
  creditMemoControllerFindLookupOptionsV1,
  creditMemoControllerFindOneV1,
  creditMemoControllerSuggestTransactionNumberV1,
  creditMemoControllerUpdateStatusV1,
  creditMemoControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/credit-memo/credit-memo";
import type {
  CreateCreditMemoDto,
  CreditMemoControllerFindAllV1Params,
  CreditMemoControllerFindAllV1SortBy,
  CreditMemoControllerFindAllV1SortDirection,
  CreditMemoControllerFindAllV1Status,
  UpdateCreditMemoDto,
  UpdateCreditMemoStatusDto,
  UpdateCreditMemoStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CreditMemoAccountingEntry,
  CreditMemoRecord,
  CreditMemoStatistics,
  CreditMemoStatus,
} from "@gr8books/frontend/products/books/types/general-journal/credit-memo/CreditMemoTypes";

export type CreditMemoListQuery = {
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
  status?: CreditMemoStatus | "all" | null;
};

export type CreditMemoPermissions = {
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

export type CreditMemoListData = {
  pagination: {
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  };
  permissions: CreditMemoPermissions;
  records: CreditMemoRecord[];
  statistics: CreditMemoStatistics;
};

type ApiCreditMemoLine = {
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

type ApiCreditMemo = {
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
  creditMemoType?: string | null;
  currency?: string | null;
  currencyCode?: string | null;
  exchangeRate?: number | string | null;
  amount?: number | string | null;
  totalAmount?: number | string | null;
  referenceNo?: string | null;
  remarks?: string | null;
  status?: string | null;
  branchUnitId?: number | null;
  lines?: ApiCreditMemoLine[] | null;
  details?: ApiCreditMemoLine[] | null;
  accountingEntries?: ApiCreditMemoLine[] | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

type ApiCreditMemoListResponse = {
  items?: ApiCreditMemo[];
  meta?: {
    limit?: number;
    page?: number;
    totalRecords?: number;
    totalPages?: number;
  };
  permissions?: CreditMemoPermissions;
};

type ApiCreditMemoDetailResponse = {
  memo?: ApiCreditMemo;
} | ApiCreditMemo;

export type CreditMemoNumberSuggestion = {
  branchUnitId: number;
  inputMode: "AUTO" | "MANUAL";
  moduleCode: string;
  sequenceId: number;
  transactionNo: string;
};

export type CreditMemoLookups = {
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

const StatusToBackendMap: Record<CreditMemoStatus, UpdateCreditMemoStatusDtoStatus> = {
  Cancelled: "CANCELLED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

export const StatusFromBackendMap: Record<string, CreditMemoStatus> = {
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

export async function fetchCreditMemos(query: CreditMemoListQuery = {}): Promise<CreditMemoListData> {
  const params: CreditMemoControllerFindAllV1Params = {
    amountFrom: query.amountFrom ?? undefined,
    amountTo: query.amountTo ?? undefined,
    branchUnitId: query.branchUnitId ?? undefined,
    documentDateFrom: query.documentDateFrom ?? undefined,
    documentDateTo: query.documentDateTo ?? undefined,
    limit: query.limit ?? 500,
    page: query.page ?? 1,
    search: query.search ?? undefined,
    sortBy: query.sortBy as CreditMemoControllerFindAllV1SortBy,
    sortDirection: query.sortDirection as CreditMemoControllerFindAllV1SortDirection,
    status: query.status && query.status !== "all" ? (StatusToBackendMap[query.status] as CreditMemoControllerFindAllV1Status) : undefined,
  };

  const response = (await creditMemoControllerFindAllV1(params)) as unknown as ApiCreditMemoListResponse;
  const items = response?.items ?? [];
  const records = items.map(mapApiMemoToRecord);

  const statistics: CreditMemoStatistics = {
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

export async function fetchCreditMemo(id: string, branchUnitId?: number | null): Promise<CreditMemoRecord> {
  const response = (await creditMemoControllerFindOneV1(id, { branchUnitId: branchUnitId ?? undefined })) as unknown as ApiCreditMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiCreditMemo);
  return mapApiMemoToRecord(memo);
}

export async function fetchCreditMemoNumberSuggestion(branchUnitId?: number | null): Promise<CreditMemoNumberSuggestion> {
  const response = (await creditMemoControllerSuggestTransactionNumberV1({ branchUnitId: branchUnitId ?? undefined })) as unknown as CreditMemoNumberSuggestion;
  return response;
}

export async function fetchCreditMemoLookups(): Promise<CreditMemoLookups> {
  const response = (await creditMemoControllerFindLookupOptionsV1()) as unknown as Partial<CreditMemoLookups>;
  return {
    accounts: response?.accounts ?? [],
    parties: response?.parties ?? [],
    responsibilityCenters: response?.responsibilityCenters ?? [],
    taxCodes: response?.taxCodes ?? [],
  };
}

export async function createCreditMemo(record: CreditMemoRecord, branchUnitId?: number | null): Promise<CreditMemoRecord> {
  const dto: CreateCreditMemoDto = {
    branchUnitId: branchUnitId ?? record.branchUnitId ?? undefined,
    creditDebitTypeId: record.creditDebitTypeId,
    currencyCode: record.currency,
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

  const response = (await creditMemoControllerCreateV1(dto)) as unknown as ApiCreditMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiCreditMemo);
  return mapApiMemoToRecord(memo);
}

export async function updateCreditMemo(record: CreditMemoRecord, branchUnitId?: number | null): Promise<CreditMemoRecord> {
  const dto: UpdateCreditMemoDto = {
    branchUnitId: branchUnitId ?? record.branchUnitId ?? undefined,
    creditDebitTypeId: record.creditDebitTypeId,
    currencyCode: record.currency,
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

  const response = (await creditMemoControllerUpdateV1(record.id, dto)) as unknown as ApiCreditMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiCreditMemo);
  return mapApiMemoToRecord(memo);
}

export async function updateCreditMemoStatus(input: { recordId: string; status: CreditMemoStatus }): Promise<CreditMemoRecord> {
  const dto: UpdateCreditMemoStatusDto = {
    status: StatusToBackendMap[input.status],
  };

  const response = (await creditMemoControllerUpdateStatusV1(input.recordId, dto)) as unknown as ApiCreditMemoDetailResponse;
  const memo = "memo" in response && response.memo ? response.memo : (response as ApiCreditMemo);
  return mapApiMemoToRecord(memo);
}

function mapApiMemoToRecord(memo: ApiCreditMemo): CreditMemoRecord {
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
    creditMemoType: memo.creditMemoType ?? "",
    currency: memo.currencyCode ?? memo.currency ?? "PHP",
    exchangeRate: Number(memo.exchangeRate ?? 1),
    amount: Number(memo.totalAmount ?? memo.amount ?? 0),
    referenceNo: memo.referenceNo ?? "",
    remarks: memo.remarks ?? "",
    status: StatusFromBackendMap[memo.status ?? ""] ?? "Draft",
    branchUnitId: memo.branchUnitId ?? undefined,
    accountingEntries: (memo.lines || memo.details || memo.accountingEntries || []).map((detail: ApiCreditMemoLine, index: number): CreditMemoAccountingEntry => ({
      id: String(detail.id ?? `cm-entry-${index}`),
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
