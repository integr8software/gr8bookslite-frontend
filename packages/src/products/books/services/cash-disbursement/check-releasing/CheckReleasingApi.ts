"use client";

import {
  checkReleasingControllerFindAllV1,
  checkReleasingControllerSetStatusV1,
} from "@gr8books/frontend/shared/generated/api/check-releasing/check-releasing";
import type {
  CheckReleasingControllerFindAllV1Params,
  CheckReleasingListResponseDto,
  SetCheckReleasingStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const CheckReleasingQueryKeys = {
  all: ["check-releasing"] as const,
  list: (companyId: number | null, branchUnitId: number | null) => [...CheckReleasingQueryKeys.all, "list", companyId, branchUnitId] as const,
};

/** Loads every check of the active branch (the list filters, sorts and pages on the client). */
export async function fetchAllCheckReleasingRecords(params: Pick<CheckReleasingControllerFindAllV1Params, "branchUnitId">) {
  const records: CheckReleasingListResponseDto["records"] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await checkReleasingControllerFindAllV1({ ...params, page, limit: 200 });
    records.push(...result.records);
    totalPages = result.pagination.totalPages;
    page += 1;
  } while (page <= totalPages);
  return records;
}

/** Releases, clears, cancels or unreleases one check. No journal entry is created; the change is audited on the DV. */
export function setCheckReleasingStatus(payload: SetCheckReleasingStatusDto) {
  return checkReleasingControllerSetStatusV1(payload);
}
