"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import {
  FetchChartAccountsTree,
  SaveChartAccount,
} from "@gr8books/frontend/products/books/services/financial-maintenance/charts-of-accounts/ChartsOfAccountsApi";
import { ChartsOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/charts-of-accounts/ChartsOfAccountsQueryKeys";
import type { ChartAccountFormValues } from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import type { FundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Fund Account Title picker: selecting a posting account fills the Fund Account Code; admins can add a new account in place. */
export function useFundAccountTitle({ draft, setDraft, isReadonly }: {
  draft: FundDraft;
  setDraft: Dispatch<SetStateAction<FundDraft>>;
  isReadonly: boolean;
}) {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const companyId = authProfileQuery.data?.activeCompanyId ?? null;
  // Same rule as Chart of Accounts maintenance: only Admin and Super Admin create accounts.
  const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
  const canAdd = !isReadonly && (effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // A fund holds cash, so only asset accounts qualify (the backend rejects any other type).
  const accounts = usePostingAccountLookup({ accountType: "ASSET" }, { enabled: !isReadonly });
  // The full tree is only needed to pick a parent in the Add Account Title drawer.
  const accountTree = useQuery({
    queryKey: ChartsOfAccountsQueryKeys.tree(companyId),
    queryFn: FetchChartAccountsTree,
    enabled: canAdd && isDialogOpen && Boolean(companyId),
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

  async function saveAccount(values: ChartAccountFormValues) {
    if (!canAdd || isSaving) return;
    setIsSaving(true);
    try {
      const saved = await SaveChartAccount(values);
      await queryClient.invalidateQueries({ queryKey: ChartsOfAccountsQueryKeys.tree(companyId) });
      setIsDialogOpen(false);
      const refreshed = await accounts.refetch();
      const account = refreshed.data?.find((item) => item.accountId === saved.id);
      if (!account) {
        toast.error("Account saved, but only active posting asset accounts can be used as the Fund Account Title.");
        return;
      }
      setDraft((current) => ({
        ...current,
        fundAccountId: account.accountId,
        fundAccountCode: account.accountCode,
        fundAccountTitle: account.accountTitle,
      }));
      toast.success("Account Title added.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the account."));
    } finally {
      setIsSaving(false);
    }
  }

  return {
    options,
    selectAccount,
    canAdd,
    isDialogOpen: canAdd && isDialogOpen,
    isSaving,
    accountTree: accountTree.data ?? [],
    openDialog: () => { if (canAdd) setIsDialogOpen(true); },
    closeDialog: () => setIsDialogOpen(false),
    saveAccount,
    isError: accounts.isError,
  };
}
