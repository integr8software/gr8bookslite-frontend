import { formatExchangeRateDisplay } from "@gr8books/frontend/shared/utils/number.util";
import {
  bankAccountsControllerCreateV1,
  bankAccountsControllerFindAllV1,
  bankAccountsControllerImportBankAccountsV1,
  bankAccountsControllerUpdateStatusV1,
  bankAccountsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/bank-accounts/bank-accounts";
import type {
  BankAccountResponseDto,
  BankAccountResponseDtoStatus,
  CreateBankAccountDto,
  CreateBankAccountDtoStatus,
  UpdateBankAccountDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  mapBankAccountTypeFromApi,
  requireBankAccountTypeToApi,
} from "@gr8books/frontend/products/books/services/financial-setup/bank-accounts/BankAccountTypeMapper";
import type {
  BankAccounts,
  BankAccountsFormValues,
  BankAccountsListResult,
  BankAccountsStatus,
  CreateBankResult,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { cleanOptional } from "@gr8books/frontend/shared/utils/string.util";

export async function fetchBanks(): Promise<BankAccountsListResult> {
  const response = await bankAccountsControllerFindAllV1();
  const banks = response.bankAccounts.map(mapApiBank);

  return {
    banks,
    statistics: {
      totalBanks: response.statistics?.totalBanks ?? banks.length,
      activeBanks: response.statistics?.activeBanks ?? banks.filter((bank) => bank.status === "Active").length,
      inactiveBanks: response.statistics?.inactiveBanks ?? banks.filter((bank) => bank.status === "Inactive").length,
      defaultBanks: response.statistics?.defaultBanks ?? banks.filter((bank) => bank.isDefault).length,
    },
    permissions: {
      canView: response.permissions?.canView ?? true,
      canCreate: response.permissions?.canCreate ?? true,
      canUpdate: response.permissions?.canUpdate ?? true,
      canExport: response.permissions?.canExport ?? true,
      canImport: response.permissions?.canImport ?? true,
    },
  };
}

export async function createBank(values: BankAccountsFormValues): Promise<CreateBankResult> {
  const response = await bankAccountsControllerCreateV1(toApiBankPayload(values));

  return {
    ...mapApiBank(response.bankAccount),
    message: response.message,
  };
}

export async function updateBank(bank: BankAccounts): Promise<BankAccounts> {
  const response = await bankAccountsControllerUpdateV1(bank.id, toApiUpdateBankPayload(bank));

  return mapApiBank(response.bankAccount);
}

export async function updateBankStatus(bank: BankAccounts): Promise<BankAccounts> {
  const response = await bankAccountsControllerUpdateStatusV1(bank.id, {
    status: mapStatusToApi(bank.status),
  });

  return mapApiBank(response.bankAccount);
}
export async function importBanks(banks: BankAccountsFormValues[]): Promise<BankAccounts[]> {
  const response = await bankAccountsControllerImportBankAccountsV1({
    banks: banks.map((bank) => toApiBankPayload(bank)),
  });

  return response.bankAccounts.map(mapApiBank);
}

function mapApiBank(bank: BankAccountResponseDto): BankAccounts {
  return {
    id: bank.id,
    coaId: bank.coaId,
    accountCode: bank.accountCode,
    accountTitle: bank.chartAccount?.accountTitle ?? bank.accountName,
    bankName: bank.bankName,
    branch: bank.branch ?? "",
    accountNumber: bank.accountNumber,
    accountName: bank.accountName,
    accountType: bank.accountType ? mapBankAccountTypeFromApi(bank.accountType) : "",
    currencyCode: bank.currencyCode ?? "PHP",
    currencyExchangeRate: formatApiExchangeRate(bank.currencyExchangeRate),
    isDefault: bank.isDefault,
    seriesStart: bank.seriesStart ?? "",
    seriesEnd: bank.seriesEnd ?? "",
    seriesDigits: bank.seriesDigits ? String(bank.seriesDigits) : "",
    status: mapStatusFromApi(bank.status),
    createdBy: bank.createdBy,
    createdAt: bank.createdAt,
    updatedBy: bank.updatedBy,
    updatedAt: bank.updatedAt ?? undefined,
  };
}

function toApiBankPayload(bank: BankAccountsFormValues): CreateBankAccountDto {
  return {
    // The form sends the selected account; import rows name it by account code.
    coaId: cleanOptional(bank.coaId),
    accountCode: bank.coaId ? undefined : cleanOptional(bank.accountCode),
    bankName: bank.bankName.trim(),
    branch: cleanOptional(bank.branch),
    accountNumber: cleanOptional(bank.accountNumber),
    accountType: requireBankAccountTypeToApi(bank.accountType),
    currencyCode: bank.currencyCode.trim(),
    currencyExchangeRate: parseExchangeRate(bank.currencyExchangeRate),
    seriesStart: bank.seriesStart.trim(),
    seriesEnd: bank.seriesEnd.trim(),
    seriesDigits: Number(bank.seriesDigits),
    isDefault: bank.isDefault,
    status: mapStatusToApi(bank.status),
  };
}

function toApiUpdateBankPayload(bank: BankAccounts): UpdateBankAccountDto {
  return {
    coaId: bank.coaId,
    bankName: bank.bankName.trim(),
    branch: cleanOptional(bank.branch),
    accountNumber: cleanOptional(bank.accountNumber),
    accountName: cleanOptional(bank.accountName),
    accountType: requireBankAccountTypeToApi(bank.accountType),
    currencyCode: cleanOptional(bank.currencyCode),
    currencyExchangeRate: parseExchangeRate(bank.currencyExchangeRate),
    seriesStart: bank.seriesStart.trim(),
    seriesEnd: bank.seriesEnd.trim(),
    seriesDigits: Number(bank.seriesDigits),
    isDefault: bank.isDefault,
    status: mapStatusToApi(bank.status),
  };
}

function mapStatusFromApi(value: BankAccountResponseDtoStatus): BankAccountsStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapStatusToApi(value: BankAccountsStatus): CreateBankAccountDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}

function parseExchangeRate(value: string) {
  const rate = Number(value.replace(/,/g, ""));
  return rate > 0 ? rate : undefined;
}

// A bank saved before rates were required has none; leave it blank so a foreign bank must enter one.
function formatApiExchangeRate(value: number | null | undefined) {
  return value ? formatExchangeRateDisplay(value) : "";
}
