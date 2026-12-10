"use client";

import {
  cashAndCheckReleaseControllerFindAllV1,
  cashAndCheckReleaseControllerSetStatusV1,
} from "@gr8books/frontend/shared/generated/api/cash-and-check-release/cash-and-check-release";
import type {
  CashAndCheckReleaseControllerFindAllV1Params,
  CashAndCheckReleaseListResponseDto,
  SetCashAndCheckReleaseStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const CashAndCheckReleaseQueryKeys = {
  all: ["cash-and-check-release"] as const,
  list: (companyId: number | null, branchUnitId: number | null) => [...CashAndCheckReleaseQueryKeys.all, "list", companyId, branchUnitId] as const,
};

/** Loads the cash of every Cash Voucher and every check of the active branch (the list filters, sorts and pages on the client). */
export async function fetchAllCashAndCheckReleaseRecords(params: Pick<CashAndCheckReleaseControllerFindAllV1Params, "branchUnitId">) {
  const records: CashAndCheckReleaseListResponseDto["records"] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await cashAndCheckReleaseControllerFindAllV1({ ...params, page, limit: 200 });
    records.push(...result.records);
    totalPages = result.pagination.totalPages;
    page += 1;
  } while (page <= totalPages);
  return records;
}

/** Releases or unreleases the cash of a Cash Voucher, or releases, clears, cancels or unreleases one check. No journal entry is created; the change is audited on the voucher. */
export function setCashAndCheckReleaseStatus(payload: SetCashAndCheckReleaseStatusDto) {
  return cashAndCheckReleaseControllerSetStatusV1(payload);
}
