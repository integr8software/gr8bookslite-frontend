"use client";

import {
  MockBeginningBalanceUploaderRecords,
  createBeginningBalanceUploaderRecord,
  updateBeginningBalanceUploaderRecord,
} from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import type {
  BeginningBalanceUploaderFormValues,
  BeginningBalanceUploaderRecord,
  BeginningBalanceUploaderStatus,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";

// In-memory record storage initialized with mock data
let inMemoryRecords: BeginningBalanceUploaderRecord[] = [
  ...MockBeginningBalanceUploaderRecords,
];

export type BeginningBalanceUploaderListFilters = {
  query?: string;
  statusFilter?: string;
  startDate?: string;
  endDate?: string;
  amountFrom?: number;
  amountTo?: number;
};

export async function fetchBeginningBalanceUploaderList(
  filters: BeginningBalanceUploaderListFilters = {},
): Promise<BeginningBalanceUploaderRecord[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 50));

  let results = [...inMemoryRecords];

  if (filters.query?.trim()) {
    const q = filters.query.trim().toLowerCase();
    results = results.filter((r) =>
      [r.transactionNumber, r.documentDate, r.remarks, r.status, r.currencyType]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }

  if (filters.statusFilter && filters.statusFilter !== "ALL") {
    results = results.filter((r) => r.status === filters.statusFilter);
  }

  if (filters.startDate) {
    results = results.filter((r) => r.documentDate >= filters.startDate!);
  }

  if (filters.endDate) {
    results = results.filter((r) => r.documentDate <= filters.endDate!);
  }

  return results;
}

export async function fetchBeginningBalanceUploaderById(
  id: string,
): Promise<BeginningBalanceUploaderRecord | null> {
  await new Promise((resolve) => setTimeout(resolve, 40));
  const record = inMemoryRecords.find((r) => r.id === id);
  return record ? { ...record, rows: record.rows.map((row) => ({ ...row })) } : null;
}

export async function createBeginningBalanceUploaderApi(
  values: BeginningBalanceUploaderFormValues,
  status: BeginningBalanceUploaderStatus = "Draft",
): Promise<BeginningBalanceUploaderRecord> {
  await new Promise((resolve) => setTimeout(resolve, 60));
  const newRecord = createBeginningBalanceUploaderRecord(values, status);
  inMemoryRecords = [newRecord, ...inMemoryRecords];
  return newRecord;
}

export async function updateBeginningBalanceUploaderApi(
  id: string,
  values: Partial<BeginningBalanceUploaderFormValues>,
): Promise<BeginningBalanceUploaderRecord> {
  await new Promise((resolve) => setTimeout(resolve, 60));
  const existing = inMemoryRecords.find((r) => r.id === id);
  if (!existing) {
    throw new Error("Beginning balance record not found.");
  }
  const updated = updateBeginningBalanceUploaderRecord(existing, values);
  inMemoryRecords = inMemoryRecords.map((r) => (r.id === id ? updated : r));
  return updated;
}

export async function updateBeginningBalanceUploaderStatusApi(
  id: string,
  status: BeginningBalanceUploaderStatus,
): Promise<BeginningBalanceUploaderRecord> {
  await new Promise((resolve) => setTimeout(resolve, 50));
  const existing = inMemoryRecords.find((r) => r.id === id);
  if (!existing) {
    throw new Error("Beginning balance record not found.");
  }
  const updated: BeginningBalanceUploaderRecord = {
    ...existing,
    status,
    updatedAt: new Date().toISOString(),
    updatedBy: "System User",
  };
  inMemoryRecords = inMemoryRecords.map((r) => (r.id === id ? updated : r));
  return updated;
}

export async function deleteBeginningBalanceUploaderApi(id: string): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 50));
  inMemoryRecords = inMemoryRecords.filter((r) => r.id !== id);
  return id;
}
