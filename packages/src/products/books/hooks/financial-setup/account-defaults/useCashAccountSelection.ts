import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getAccountDefaultsControllerGetCashAccountSelectionV1QueryKey,
  useAccountDefaultsControllerGetCashAccountSelectionV1,
  useAccountDefaultsControllerSaveCashAccountSelectionV1,
} from "@gr8books/frontend/shared/generated/api/account-defaults/account-defaults";
import { getCashVoucherControllerGetDefaultAccountsV1QueryKey } from "@gr8books/frontend/shared/generated/api/cash-voucher/cash-voucher";
import type { CashAccountSelectionDtoCashAccountSelection } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type CashAccountSelection = CashAccountSelectionDtoCashAccountSelection;

export function useCashAccountSelection() {
  const queryClient = useQueryClient();
  const query = useAccountDefaultsControllerGetCashAccountSelectionV1();
  const mutation = useAccountDefaultsControllerSaveCashAccountSelectionV1();
  const [draft, setDraft] = useState<CashAccountSelection | null>(null);
  const saved = query.data?.cashAccountSelection ?? "single";
  const value = draft ?? saved;

  return {
    value,
    setValue: setDraft,
    isLoading: query.isPending,
    isDirty: draft !== null && draft !== saved,
    reset: () => setDraft(null),
    save: async () => {
      const result = await mutation.mutateAsync({ data: { cashAccountSelection: value } });
      queryClient.setQueryData(getAccountDefaultsControllerGetCashAccountSelectionV1QueryKey(), result);
      await queryClient.invalidateQueries({ queryKey: getCashVoucherControllerGetDefaultAccountsV1QueryKey() });
      setDraft(null);
    },
  };
}
