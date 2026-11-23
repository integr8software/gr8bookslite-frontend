import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { PurchaseJournalApiPath } from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import { getFilledPurchaseJournalEntries } from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalData";
import type {
  PurchaseJournalApiStatus,
  PurchaseJournalFormValues,
  PurchaseJournalRecord,
  PurchaseJournalStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";

type PurchaseJournalLineResponse = {
  id: string | null;
  accountCode: string;
  accountTitle: string | null;
  debit: number;
  credit: number;
  partyCode: string | null;
  partyName: string | null;
  vatType: string | null;
  atcCode: string | null;
  responsibilityCenter: string | null;
  particulars: string | null;
  refNo: string | null;
};

type PurchaseJournalResponse = {
  id: string;
  branchUnitId: number;
  transNo: string;
  journalDate: string | null;
  postingDate: string | null;
  partyCode: string;
  partyName: string;
  supplierAddress: string | null;
  supplierTin: string | null;
  invoiceNo: string | null;
  invoiceDate: string | null;
  referenceNo: string | null;
  terms: string | null;
  dueDate: string | null;
  currency: string;
  exchangeRate: number;
  responsibilityCenterId: string | null;
  responsibilityCenter: string | null;
  totalDebit: number;
  totalCredit: number;
  remarks: string | null;
  status: PurchaseJournalApiStatus;
  lines: PurchaseJournalLineResponse[];
  createdAt: string;
  updatedAt: string;
};

type TransactionNumberSuggestion = {
  inputMode: "Auto" | "Manual" | string;
  transactionNumber: string;
};

const StatusFromApi: Record<PurchaseJournalApiStatus, PurchaseJournalStatus> = {
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
  DISAPPROVED: "Disapproved",
  CANCELLED: "Cancelled",
};

const StatusToApi: Record<PurchaseJournalStatus, PurchaseJournalApiStatus> = {
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
  Disapproved: "DISAPPROVED",
  Cancelled: "CANCELLED",
};

export async function fetchPurchaseJournals(): Promise<PurchaseJournalRecord[]> {
  const response = await ApiClient.get<{ purchaseJournals: PurchaseJournalResponse[] }>(PurchaseJournalApiPath, {
    params: { page: 1, limit: 100 },
  });
  return response.data.purchaseJournals.map(mapPurchaseJournalResponse);
}

export async function fetchPurchaseJournalById(id: string): Promise<PurchaseJournalRecord> {
  const response = await ApiClient.get<{ purchaseJournal: PurchaseJournalResponse }>(`${PurchaseJournalApiPath}/${encodeURIComponent(id)}`);
  return mapPurchaseJournalResponse(response.data.purchaseJournal);
}

export async function fetchPurchaseJournalTransactionNumber(branchUnitId?: number | null): Promise<TransactionNumberSuggestion> {
  const response = await ApiClient.get<TransactionNumberSuggestion>(`${PurchaseJournalApiPath}/transaction-number`, {
    params: branchUnitId ? { branchUnitId } : undefined,
  });
  return response.data;
}

export async function createPurchaseJournal(
  values: PurchaseJournalFormValues,
  options: { saveAsDraft: boolean; branchUnitId?: number | null },
): Promise<PurchaseJournalRecord> {
  const response = await ApiClient.post<{ purchaseJournal: PurchaseJournalResponse }>(PurchaseJournalApiPath, {
    ...createPurchaseJournalPayload(values, options.saveAsDraft),
    ...(options.branchUnitId ? { branchUnitId: options.branchUnitId } : {}),
  });
  return mapPurchaseJournalResponse(response.data.purchaseJournal);
}

export async function updatePurchaseJournal(
  id: string,
  values: PurchaseJournalFormValues,
  options: { saveAsDraft: boolean },
): Promise<PurchaseJournalRecord> {
  const response = await ApiClient.patch<{ purchaseJournal: PurchaseJournalResponse }>(
    `${PurchaseJournalApiPath}/${encodeURIComponent(id)}`,
    createPurchaseJournalPayload(values, options.saveAsDraft),
  );
  return mapPurchaseJournalResponse(response.data.purchaseJournal);
}

export async function updatePurchaseJournalStatus(id: string, status: PurchaseJournalStatus): Promise<PurchaseJournalRecord> {
  const response = await ApiClient.patch<{ purchaseJournal: PurchaseJournalResponse }>(
    `${PurchaseJournalApiPath}/${encodeURIComponent(id)}/status`,
    { status: StatusToApi[status] },
  );
  return mapPurchaseJournalResponse(response.data.purchaseJournal);
}

export async function discardPurchaseJournalDraft(id: string): Promise<void> {
  await ApiClient.delete(`${PurchaseJournalApiPath}/${encodeURIComponent(id)}/draft`);
}

function createPurchaseJournalPayload(values: PurchaseJournalFormValues, saveAsDraft: boolean) {
  return {
    saveAsDraft,
    transNo: values.transNo.trim() || null,
    journalDate: values.journalDate,
    postingDate: values.postingDate || null,
    partyCode: values.vceCode,
    supplierAddress: values.supplierAddress || null,
    supplierTin: values.supplierTin || null,
    invoiceNo: values.invoiceNo || null,
    invoiceDate: values.invoiceDate || null,
    referenceNo: values.referenceNo || null,
    terms: values.terms || null,
    dueDate: values.dueDate || null,
    currency: values.currency,
    responsibilityCenterId: values.responsibilityCenterId || null,
    remarks: values.remarks || null,
    lines: getFilledPurchaseJournalEntries(values.accountingEntries).map((entry) => ({
      id: entry.id,
      accountCode: entry.accountCode,
      accountTitle: entry.accountTitle || null,
      debit: Number(entry.debit) || 0,
      credit: Number(entry.credit) || 0,
      partyCode: entry.partyCode || null,
      partyName: entry.partyName || null,
      vatType: entry.vatType || null,
      atcCode: entry.atcCode || null,
      responsibilityCenter: entry.responsibilityCenter || null,
      particulars: entry.particulars || null,
      refNo: entry.refNo || null,
    })),
  };
}

function mapPurchaseJournalResponse(response: PurchaseJournalResponse): PurchaseJournalRecord {
  return {
    id: response.id,
    branchUnitId: response.branchUnitId,
    transNo: response.transNo,
    journalDate: response.journalDate ?? "",
    postingDate: response.postingDate ?? "",
    vceCode: response.partyCode,
    vceName: response.partyName,
    supplierAddress: response.supplierAddress ?? "",
    supplierTin: response.supplierTin ?? "",
    invoiceNo: response.invoiceNo ?? "",
    invoiceDate: response.invoiceDate ?? "",
    referenceNo: response.referenceNo ?? "",
    terms: response.terms ?? "",
    dueDate: response.dueDate ?? "",
    currency: response.currency,
    responsibilityCenterId: response.responsibilityCenterId ?? "",
    responsibilityCenter: response.responsibilityCenter ?? "",
    remarks: response.remarks ?? "",
    status: StatusFromApi[response.status] ?? "Draft",
    totalDebit: response.totalDebit,
    totalCredit: response.totalCredit,
    accountingEntries: response.lines.map((line, index) => ({
      id: line.id ?? `${response.id}-${index + 1}`,
      accountCode: line.accountCode,
      accountTitle: line.accountTitle ?? "",
      debit: line.debit,
      credit: line.credit,
      partyCode: line.partyCode ?? "",
      partyName: line.partyName ?? "",
      vatType: line.vatType ?? "",
      atcCode: line.atcCode ?? "",
      responsibilityCenter: line.responsibilityCenter ?? "",
      particulars: line.particulars ?? "",
      refNo: line.refNo ?? "",
    })),
    createdAt: response.createdAt,
    updatedAt: response.updatedAt,
  };
}
