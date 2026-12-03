"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { fetchCashAdvanceAdvanceAccountOptions } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import {
  FetchChartAccountsTree,
  SaveChartAccount,
} from "@gr8books/frontend/products/books/services/financial-maintenance/charts-of-accounts/ChartsOfAccountsApi";
import { ChartsOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/charts-of-accounts/ChartsOfAccountsQueryKeys";
import type { CashAdvanceTypeDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import type { ChartAccountFormValues } from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Advance Account picker: the Cash Advance Type maps directly to a posting Chart of Accounts entry. */
export function useCashAdvanceTypeAdvanceAccount({ draft, setDraft, isReadonly }: {
  draft: CashAdvanceTypeDraft;
  setDraft: Dispatch<SetStateAction<CashAdvanceTypeDraft>>;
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

  const accounts = useQuery({ queryKey: CashAdvanceQueryKeys.advanceAccountOptions(), queryFn: fetchCashAdvanceAdvanceAccountOptions });
  // The full tree is only needed to pick a parent in the Add Account Title drawer.
  const accountTree = useQuery({
    queryKey: ChartsOfAccountsQueryKeys.tree(companyId),
    queryFn: FetchChartAccountsTree,
    enabled: canAdd && isDialogOpen && Boolean(companyId),
  });

  const options = (accounts.data ?? []).map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode }));
  if (draft.advanceAccountId && !options.some((option) => option.value === draft.advanceAccountId)) {
    options.unshift({ value: draft.advanceAccountId, name: draft.advanceAccountTitle ?? "Selected Advance Account", label: draft.advanceAccountCode ?? "" });
  }

  function selectAccount(value: string | string[]) {
    if (isReadonly) return;
    const id = String(value || "");
    const account = accounts.data?.find((item) => item.accountId === id);
    // Preserve the saved snapshot if the existing selection is unavailable in the lookup.
    if (id && !account) return;
    setDraft((current) => ({
      ...current,
      advanceAccountId: id || null,
      advanceAccountCode: account?.accountCode ?? null,
      advanceAccountTitle: account?.accountTitle ?? null,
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
        toast.error("Account saved, but only active posting accounts can be used as the Account Title.");
        return;
      }
      setDraft((current) => ({
        ...current,
        advanceAccountId: account.accountId,
        advanceAccountCode: account.accountCode,
        advanceAccountTitle: account.accountTitle,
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
    retry: () => { void accounts.refetch(); },
  };
}
