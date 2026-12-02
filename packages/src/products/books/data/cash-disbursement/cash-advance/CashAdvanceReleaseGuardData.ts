import axios from "axios";
import { ApiClientError } from "@gr8books/frontend/shared/services/api/ApiClient";

export const CashAdvanceDuplicateReleaseErrorCode = "CA_DUPLICATE_RELEASE";

export type CashAdvanceExistingRelease = {
  type: "CV" | "DV";
  documentId: string;
  key: string;
  transactionNo: string;
  status: string;
  amount: number;
  documentDate: string;
  createdAt: string;
};

export type CashAdvanceDuplicateReleaseConflict = {
  message: string;
  cashAdvances: Array<{
    cashAdvanceId: string;
    transactionNo: string;
    requestedAmount: number;
    likelyDuplicate: boolean;
    existing: CashAdvanceExistingRelease[];
  }>;
};

/** Reads the backend 409 raised when an approved Cash Advance already has another active release CV/DV. */
export function parseCashAdvanceDuplicateReleaseConflict(error: unknown): CashAdvanceDuplicateReleaseConflict | null {
  // ApiClient wraps Axios errors in ApiClientError and keeps the response body in `data`.
  const status = error instanceof ApiClientError ? error.status : axios.isAxiosError(error) ? error.response?.status : undefined;
  const body = error instanceof ApiClientError ? error.data : axios.isAxiosError(error) ? error.response?.data : undefined;
  if (status !== 409 || !body || typeof body !== "object") return null;
  const data = body as Partial<CashAdvanceDuplicateReleaseConflict> & { code?: unknown };
  if (data?.code !== CashAdvanceDuplicateReleaseErrorCode || !Array.isArray(data.cashAdvances)) return null;
  return { message: typeof data.message === "string" ? data.message : "", cashAdvances: data.cashAdvances };
}

/** Every existing release the user reviewed; the backend asks again if this set changes. */
export function getAcknowledgedReleaseIds(conflict: CashAdvanceDuplicateReleaseConflict) {
  return [...new Set(conflict.cashAdvances.flatMap((advance) => advance.existing.map((release) => release.key)))];
}
