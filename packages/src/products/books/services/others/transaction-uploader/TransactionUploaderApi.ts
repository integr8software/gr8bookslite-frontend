import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { completeCashVoucherUpload, completeDisbursementVoucherUpload, type DisbursementVoucherUploadLookups } from "@gr8books/frontend/products/books/data/others/transaction-uploader/DisbursementVoucherUploadData";
import { fetchDisbursementTypes } from "@gr8books/frontend/products/books/services/financial-maintenance/disbursement-type/DisbursementTypeApi";
import { fetchPartyLookupOptions } from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import { fetchAlphanumericTaxCodes } from "@gr8books/frontend/shared/services/tax/AlphanumericTaxCodeApi";
import {
  TransactionUploadTargetByCode,
  type TransactionUploadCode,
} from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";

export type TransactionUploadHistory = {
  id: string;
  fileName: string;
  attemptedCount: number;
  importedCount: number;
  records: string[];
  failureReason: string | null;
  actorName: string;
  createdAt: string;
};

export async function suggestTransactionUploadHeaders(input: { moduleCode: TransactionUploadCode; headers: string[]; fields: string[] }) {
  const { data } = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: Array<string | null> }>(
    "/api/v1/maintenance/import-history/transaction-uploader/analyze", input,
  );
  return data;
}

export async function fetchTransactionUploadHistory(): Promise<TransactionUploadHistory[]> {
  const { data } = await ApiClient.get<{ uploads: TransactionUploadHistory[] }>("/api/v1/maintenance/import-history/transaction-uploader");
  return data.uploads;
}

function findCreatedIdentity(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const record = value as Record<string, unknown>;
  for (const key of ["transactionNo", "voucherNo", "documentNo", "referenceNo", "transNo", "id"]) {
    if (typeof record[key] === "string" || typeof record[key] === "number") return String(record[key]);
  }
  for (const key of ["data", "record", "transaction", "voucher"]) {
    const nested = findCreatedIdentity(record[key]);
    if (nested) return nested;
  }
  return "";
}

export async function loadDisbursementVoucherUploadLookups(): Promise<DisbursementVoucherUploadLookups> {
  const [types, parties, taxCodes] = await Promise.all([
    fetchDisbursementTypes("disbursement"),
    fetchPartyLookupOptions({ detail: "complete" }),
    fetchAlphanumericTaxCodes(),
  ]);
  return { types: types.disbursementTypes, parties, taxCodes };
}

export async function createUploadedTransaction(
  code: TransactionUploadCode,
  payload: Record<string, unknown>,
  voucherSheet = false,
  voucherLookups?: Promise<DisbursementVoucherUploadLookups>,
): Promise<string> {
  const target = TransactionUploadTargetByCode.get(code);
  if (!target) throw new Error(`Module ${code} is not supported.`);
  const completedPayload = voucherSheet
    ? code === "CV"
      ? completeCashVoucherUpload(payload, await (voucherLookups ?? loadDisbursementVoucherUploadLookups()))
      : completeDisbursementVoucherUpload(payload, await (voucherLookups ?? loadDisbursementVoucherUploadLookups()))
    : payload;
  const { data } = await ApiClient.post<unknown>(`/api/v1/${target.path}`, completedPayload);
  return findCreatedIdentity(data) || `${code} created`;
}

export async function recordTransactionUploadHistory(input: {
  fileName: string;
  attemptedCount: number;
  records: string[];
  failureReason?: string;
}): Promise<void> {
  await ApiClient.post("/api/v1/maintenance/import-history/transaction-uploader", { ...input, mode: "all-rows" });
}
