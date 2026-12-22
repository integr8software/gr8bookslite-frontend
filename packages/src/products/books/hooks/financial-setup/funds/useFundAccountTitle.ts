"use client";

import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { FundsQueryKeys, fetchFundDefaultAccounts } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { useChartAccountQuickAdd } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartAccountQuickAdd";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import type { FundDraft } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsTypes";

/**
 * Fund Account Title picker: selecting a posting account fills the Fund Account Code; admins can add a new account in place.
 * A new fund starts from the Default Accounts role of its classification (Petty Cash Fund or Revolving Fund, decision 2026-12-15).
 */
export function useFundAccountTitle({ draft, setDraft, isReadonly, isNew = false }: {
  draft: FundDraft;
  setDraft: Dispatch<SetStateAction<FundDraft>>;
  isReadonly: boolean;
  /** Add mode: prefill the default account; edit and view never change the saved account. */
  isNew?: boolean;
}) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const defaults = useQuery({ queryKey: FundsQueryKeys.defaultAccounts(companyId), queryFn: fetchFundDefaultAccounts, enabled: isNew && !isReadonly });
  // The account the form last filled in as a default; a different account was picked by the user and is never replaced.
  const appliedDefaultId = useRef("");
  const defaultAccount = defaults.data?.[draft.classification] ?? null;
  useEffect(() => {
    if (!isNew || isReadonly || !defaults.data) return;
    if (draft.fundAccountId && draft.fundAccountId !== appliedDefaultId.current) return;
    const next = defaultAccount?.accountId ?? "";
    if (next === draft.fundAccountId) return;
    appliedDefaultId.current = next;
    setDraft((current) => ({
      ...current,
      fundAccountId: next,
      fundAccountCode: defaultAccount?.accountCode ?? "",
      fundAccountTitle: defaultAccount?.accountTitle ?? "",
    }));
  }, [isNew, isReadonly, defaults.data, defaultAccount, draft.fundAccountId, setDraft]);

  const appliedVarianceDefaults = useRef(false);
  useEffect(() => {
    if (!isNew || isReadonly || !defaults.data || appliedVarianceDefaults.current) return;
    appliedVarianceDefaults.current = true;
    const { cashOver, cashShort } = defaults.data;
    setDraft((current) => ({
      ...current,
      ...(!current.cashOverAccountId && cashOver
        ? { cashOverAccountId: cashOver.accountId, cashOverAccountCode: cashOver.accountCode, cashOverAccountTitle: cashOver.accountTitle }
        : {}),
      ...(!current.cashShortAccountId && cashShort
        ? { cashShortAccountId: cashShort.accountId, cashShortAccountCode: cashShort.accountCode, cashShortAccountTitle: cashShort.accountTitle }
        : {}),
    }));
  }, [isNew, isReadonly, defaults.data, setDraft]);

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
