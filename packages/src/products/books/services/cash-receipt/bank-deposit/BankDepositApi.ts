import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { BankDepositApiPath } from "@gr8books/frontend/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants";
import type {
  BankDeposit,
  BankDepositFormValues,
  BankDepositSource,
  BankDepositSourceWarning,
} from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";

export async function fetchBankDeposits(branchUnitId: number) {
  const { data } = await ApiClient.get<{ deposits: BankDeposit[] }>(BankDepositApiPath, { params: { branchUnitId } });
  return data.deposits;
}

export async function fetchEligibleBankDepositSources(branchUnitId: number) {
  const { data } = await ApiClient.get<{ sources: BankDepositSource[]; warnings?: BankDepositSourceWarning[] }>(`${BankDepositApiPath}/eligible-sources`, {
    params: { branchUnitId },
  });
  return { sources: data.sources, warnings: data.warnings ?? [] };
}

export async function fetchBankDeposit(id: string) {
  const { data } = await ApiClient.get<{ deposit: BankDeposit }>(`${BankDepositApiPath}/${id}`);
  return data.deposit;
}

export async function createBankDeposit(values: BankDepositFormValues) {
  const { data } = await ApiClient.post<{ deposit: BankDeposit }>(BankDepositApiPath, values);
  return data.deposit;
}

export async function updateBankDeposit(id: string, values: BankDepositFormValues) {
  const { data } = await ApiClient.patch<{ deposit: BankDeposit }>(`${BankDepositApiPath}/${id}`, values);
  return data.deposit;
}

export async function postBankDeposit(id: string) {
  const { data } = await ApiClient.patch<{ deposit: BankDeposit }>(`${BankDepositApiPath}/${id}/post`);
  return data.deposit;
}

export async function cancelBankDeposit(id: string) {
  const { data } = await ApiClient.patch<{ deposit: BankDeposit }>(`${BankDepositApiPath}/${id}/cancel`);
  return data.deposit;
}
