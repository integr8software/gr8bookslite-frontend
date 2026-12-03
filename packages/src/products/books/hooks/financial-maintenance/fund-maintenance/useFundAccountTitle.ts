"use client";

import type { Dispatch, SetStateAction } from "react";
import toast from "react-hot-toast";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartAccountQuickAdd";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import type { FundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

/** Fund Account Title picker: selecting a posting account fills the Fund Account Code; admins can add a new account in place. */
export function useFundAccountTitle({ draft, setDraft, isReadonly }: {
  draft: FundDraft;
  setDraft: Dispatch<SetStateAction<FundDraft>>;
  isReadonly: boolean;
}) {
  // A fund holds cash, so only asset accounts qualify (the backend rejects any other type).
  const accounts = usePostingAccountLookup({ accountType: "ASSET" }, { enabled: !isReadonly });
  const quickAdd = useChartAccountQuickAdd({
    isReadonly,
    onSaved: async (accountId) => {
      const refreshed = await accounts.refetch();
      const account = refreshed.data?.find((item) => item.accountId === accountId);
      if (!account) {
        toast.error("Account saved, but only active posting asset accounts can be used as the Fund Account Title.");
        return false;
      }
      setDraft((current) => ({
        ...current,
        fundAccountId: account.accountId,
        fundAccountCode: account.accountCode,
        fundAccountTitle: account.accountTitle,
      }));
      return true;
    },
  });

  const options = (accounts.data ?? []).map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode }));
  // Keeps a saved account visible when the lookup no longer lists it.
  if (draft.fundAccountId && !options.some((option) => option.value === draft.fundAccountId)) {
    options.unshift({ value: draft.fundAccountId, name: draft.fundAccountTitle || "Selected", label: draft.fundAccountCode ?? "" });
  }

  function selectAccount(value: string | string[]) {
    if (isReadonly) return;
    const id = String(value || "");
    const account = accounts.data?.find((item) => item.accountId === id);
    setDraft((current) => ({
      ...current,
      fundAccountId: id,
      fundAccountCode: account?.accountCode ?? "",
      fundAccountTitle: account?.accountTitle ?? "",
    }));
  }

  return { ...quickAdd, options, selectAccount, isError: accounts.isError };
}
