import axios from "axios";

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
  if (!axios.isAxiosError(error) || error.response?.status !== 409) return null;
  const data = error.response.data as Partial<CashAdvanceDuplicateReleaseConflict> & { code?: unknown };
  if (data?.code !== CashAdvanceDuplicateReleaseErrorCode || !Array.isArray(data.cashAdvances)) return null;
  return { message: typeof data.message === "string" ? data.message : "", cashAdvances: data.cashAdvances };
}

/** Every existing release the user reviewed; the backend asks again if this set changes. */
export function getAcknowledgedReleaseIds(conflict: CashAdvanceDuplicateReleaseConflict) {
  return [...new Set(conflict.cashAdvances.flatMap((advance) => advance.existing.map((release) => release.key)))];
}
