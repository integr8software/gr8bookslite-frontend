import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { bankAccountsControllerFindUsedCheckNumbersV1 } from "@gr8books/frontend/shared/generated/api/bank-accounts/bank-accounts";
import type { BankUsedCheckNumbersResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  BankAccountLookupOption,
  BankAccountLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsLookupTypes";

type BankBackendResponse = {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber?: string;
  maskedAccountNumber?: string;
  currencyCode?: string;
  status?: string;
  [key: string]: unknown;
};

export async function fetchBankAccountLookupOptions(
  query: BankAccountLookupQuery = {},
): Promise<BankAccountLookupOption[]> {
  const response = await ApiClient.get<{ banks: BankBackendResponse[] }>(
    "/financial-setup/bank-accounts/options",
    { params: query },
  );

  return (response.data.banks ?? []).map(mapBankToLookupOption);
}

function mapBankToLookupOption(bank: BankBackendResponse): BankAccountLookupOption {
  const label = `${bank.bankName} - ${bank.accountName} (${bank.maskedAccountNumber || bank.accountNumber || ""})`;

  return {
    ...bank,
    name: label,
    label: label,
    value: bank.id,
    description: `${bank.bankName} - ${bank.accountName}`,
    bankId: bank.id,
    bankName: bank.bankName,
    accountName: bank.accountName,
  };
}

// ISSUED: checks paid out by each bank (Cash and Disbursement Vouchers, every branch).
// RECEIVED: payer checks deposited to each bank (the four receipt types).
// The backend reads the same documents as its duplicate-check rule, so the next suggested number is free on save.
export async function fetchBankUsedCheckNumbers(side: "ISSUED" | "RECEIVED"): Promise<BankUsedCheckNumbersResponseDto[]> {
  const response = await bankAccountsControllerFindUsedCheckNumbersV1({ side });
  return response.banks ?? [];
}
