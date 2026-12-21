import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { BankDepositBank, BankDepositRecord, BankDepositSource } from "@gr8books/frontend/products/books/types/cash-receipts/bank-deposit/BankDepositTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

const path = "/cash-receipts/bank-deposit";

export const BankDepositApi = {
  async list(branchUnitId: number) {
    return (await ApiClient.get<BankDepositRecord[]>(path, { params: { branchUnitId } })).data;
  },
  async available(branchUnitId: number) {
    return (await ApiClient.get<BankDepositSource[]>(`${path}/available-receipts`, { params: { branchUnitId } })).data;
  },
  async banks() {
    return (await ApiClient.get<BankDepositBank[]>(`${path}/banks`)).data;
  },
  async transactionNumber(branchUnitId: number) {
    return (await ApiClient.get<{ inputMode: "AUTO" | "MANUAL"; transactionNumber: string }>(`${path}/transaction-number`, { params: { branchUnitId } })).data;
  },
  async one(id: string) {
    return (await ApiClient.get<BankDepositRecord>(`${path}/${id}`)).data;
  },
  async create(input: { branchUnitId: number; depositDate: string; bankAccountId: string; depositNo: string; depositSlipNo: string; remarks: string; attachments: TransactionAttachment[]; sources: Array<Pick<BankDepositSource, "sourceType" | "sourceId">> }) {
    return (await ApiClient.post<BankDepositRecord>(path, input)).data;
  },
  async post(id: string) {
    return (await ApiClient.patch<BankDepositRecord>(`${path}/${id}/post`, {})).data;
  },
  async updateAttachments(id: string, attachments: TransactionAttachment[]) {
    return (await ApiClient.patch<BankDepositRecord>(`${path}/${id}/attachments`, { attachments })).data;
  },
  async cancel(id: string) {
    return (await ApiClient.patch<BankDepositRecord>(`${path}/${id}/cancel`, {})).data;
  },
};
