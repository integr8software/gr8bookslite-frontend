import { useCashVoucherControllerGetDefaultAccountsV1 } from "@gr8books/shared/generated/api/cash-voucher/cash-voucher";
import type { CashVoucherDefaultAccountsResponseDto } from "@gr8books/shared/generated/api/gR8BooksNeoAPI.schemas";
import { DefaultLookupStaleTime } from "@gr8books/shared/constants/query/QueryKeyConstants";

export function useCashVoucherDefaultAccounts() {
  return useCashVoucherControllerGetDefaultAccountsV1({
    query: {
      staleTime: DefaultLookupStaleTime,
    },
  });
}

export type { CashVoucherDefaultAccountsResponseDto };
