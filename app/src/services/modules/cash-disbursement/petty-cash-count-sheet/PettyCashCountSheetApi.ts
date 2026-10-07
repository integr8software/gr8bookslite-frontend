"use client";

import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import type {
  PettyCashCountSheetFormValues,
  PettyCashCountSheetRecord,
  PettyCashCountVoucherItem,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetTypes";

const basePath = "/cash-disbursement/petty-cash-count-sheet";

export async function fetchPettyCashCountSheetList(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  branchUnitId?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}): Promise<{
  records: PettyCashCountSheetRecord[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const response = await ApiClient.get(basePath, { params });
  return response.data;
}

export async function fetchPettyCashCountSheetById(id: string): Promise<PettyCashCountSheetRecord> {
  const response = await ApiClient.get(`${basePath}/${id}`);
  return response.data;
}

export async function createPettyCashCountSheet(
  payload: Partial<PettyCashCountSheetFormValues>,
): Promise<PettyCashCountSheetRecord> {
  const response = await ApiClient.post(basePath, payload);
  return response.data;
}

export async function updatePettyCashCountSheet(
  id: string,
  payload: Partial<PettyCashCountSheetFormValues>,
): Promise<PettyCashCountSheetRecord> {
  const response = await ApiClient.put(`${basePath}/${id}`, payload);
  return response.data;
}

export async function deletePettyCashCountSheet(id: string): Promise<{ message: string }> {
  const response = await ApiClient.delete(`${basePath}/${id}`);
  return response.data;
}

export async function fetchSuggestedSheetNumber(branchUnitId?: number): Promise<{
  sheetNo: string;
  temporarySheetNo?: string;
}> {
  const response = await ApiClient.get(`${basePath}/sheet-number`, {
    params: { branchUnitId },
  });
  return response.data;
}

export async function fetchDefaultBank(): Promise<{
  defaultBank: string | null;
  bankAccount?: { id: string; bankName: string; branch: string | null; accountName: string };
}> {
  const response = await ApiClient.get(`${basePath}/default-bank`);
  return response.data;
}

export async function fetchUnreimbursedPcvs(search?: string): Promise<{
  records: PettyCashCountVoucherItem[];
}> {
  const response = await ApiClient.get(`${basePath}/unreimbursed-pcvs`, {
    params: { search },
  });
  return response.data;
}
