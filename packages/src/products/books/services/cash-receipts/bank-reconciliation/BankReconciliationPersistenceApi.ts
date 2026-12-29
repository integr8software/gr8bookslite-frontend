import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { BankStatementLine } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankStatementPreviewData";

const path = "/cash-receipts/bank-reconciliation";

export type SavedReconciliationSummary = {
  id: string;
  bankAccountId: string;
  bankName: string;
  accountNumber: string;
  endingDate: string;
  statementEndingBalance: number;
  statementFileName: string;
  lineCount: number;
  clearedDepositIds?: string[];
  createdAt: string;
};

export type SavedReconciliationLine = {
  id: string;
  row: number;
  date: string;
  reference: string;
  description: string;
  debit: number;
  credit: number;
  status: "CLEARED" | "REVIEW" | "UNMATCHED" | "UNSUPPORTED";
  bankDepositId: string | null;
  depositNo: string | null;
  checkVoucherId: string | null;
  checkNo: string | null;
  checkVoucherNo: string | null;
  clearedAt: string | null;
};

export type SavedReconciliation = Omit<SavedReconciliationSummary, "lineCount"> & {
  branchUnitId: number;
  lines: SavedReconciliationLine[];
  events: Array<{
    id: string;
    action: string;
    lineId: string | null;
    bankDepositId: string | null;
    checkVoucherId: string | null;
    checkNo: string | null;
    actorUserId: number;
    createdAt: string;
  }>;
};

export type BankLedgerBalance = {
  bankAccountId: string;
  branchUnitId: number;
  endingDate: string;
  currencyCode: string | null;
  totalDebit: number;
  totalCredit: number;
  bookBalance: number;
};

export type ReleasedCheckCandidate = {
  id: string;
  voucherId: string;
  voucherNo: string;
  checkNo: string;
  checkDate: string | null;
  payee: string;
  amount: number;
  releasedAt: string;
};

export const BankReconciliationPersistenceApi = {
  async bookBalance(branchUnitId: number, bankAccountId: string, endingDate: string) {
    return (await ApiClient.get<BankLedgerBalance>(`${path}/book-balance`, { params: { branchUnitId, bankAccountId, endingDate } })).data;
  },
  async releasedChecks(branchUnitId: number, bankAccountId: string, endingDate: string) {
    return (await ApiClient.get<ReleasedCheckCandidate[]>(`${path}/released-checks`, { params: { branchUnitId, bankAccountId, endingDate } })).data;
  },
  async list(branchUnitId: number) {
    return (await ApiClient.get<SavedReconciliationSummary[]>(path, { params: { branchUnitId } })).data;
  },
  async one(id: string) {
    return (await ApiClient.get<SavedReconciliation>(`${path}/${id}`)).data;
  },
  async saveStatement(input: {
    branchUnitId: number;
    bankAccountId: string;
    endingDate: string;
    statementEndingBalance: number;
    statementFileName: string;
    lines: BankStatementLine[];
  }) {
    return (await ApiClient.post<SavedReconciliation>(`${path}/statement`, {
      ...input,
      lines: input.lines.map(({ row, date, reference, description, debit, credit }) => ({ row, date, reference, description, debit, credit })),
    })).data;
  },
  async clear(id: string, lineId: string, bankDepositId: string) {
    return (await ApiClient.patch<SavedReconciliation>(`${path}/${id}/lines/${lineId}/clear`, { bankDepositId })).data;
  },
  async unclear(id: string, lineId: string) {
    return (await ApiClient.patch<SavedReconciliation>(`${path}/${id}/lines/${lineId}/unclear`, {})).data;
  },
  async confirmCheck(id: string, lineId: string, voucherId: string, checkNo: string) {
    return (await ApiClient.patch<SavedReconciliation>(`${path}/${id}/lines/${lineId}/confirm-check`, { voucherId, checkNo })).data;
  },
};
