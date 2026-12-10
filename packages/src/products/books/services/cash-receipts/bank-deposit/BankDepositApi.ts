import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { BankDepositBank, BankDepositRecord, BankDepositSource } from "@gr8books/frontend/products/books/types/cash-receipts/bank-deposit/BankDepositTypes";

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
  async one(id: string) {
    return (await ApiClient.get<BankDepositRecord>(`${path}/${id}`)).data;
  },
  async create(input: { branchUnitId: number; depositDate: string; bankAccountId: string; depositSlipNo: string; remarks: string; sources: Array<Pick<BankDepositSource, "sourceType" | "sourceId">> }) {
    return (await ApiClient.post<BankDepositRecord>(path, input)).data;
  },
  async post(id: string) {
    return (await ApiClient.patch<BankDepositRecord>(`${path}/${id}/post`, {})).data;
  },
  async cancel(id: string) {
    return (await ApiClient.patch<BankDepositRecord>(`${path}/${id}/cancel`, {})).data;
  },
};
