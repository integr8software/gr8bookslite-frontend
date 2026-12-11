"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { HasAuthProfileModulePermission } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { ChartOfAccountsModuleCode } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import {
  FetchChartAccountsTree,
  SaveChartAccount,
} from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import type { ChartAccountFormValues } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** "Add Account Title" from an account picker: opens the Chart of Accounts drawer and hands the saved account id to `onSaved`. */
export function useChartAccountQuickAdd({ isReadonly, onSaved }: {
  isReadonly: boolean;
  /** Selects the new account in the form; returns false when the account cannot be used there. */
  onSaved: (accountId: string) => Promise<boolean>;
}) {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const companyId = authProfileQuery.data?.activeCompanyId ?? null;
  // Same rule as Chart of Accounts maintenance: Chart of Accounts create permission (Admin and Super Admin always).
  const canAdd = !isReadonly && HasAuthProfileModulePermission(authProfileQuery.data, ChartOfAccountsModuleCode, "create");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // The full tree is only needed to pick a parent in the Add Account Title drawer.
  const accountTree = useQuery({
    queryKey: ChartOfAccountsQueryKeys.tree(companyId),
    queryFn: FetchChartAccountsTree,
    enabled: canAdd && isDialogOpen && Boolean(companyId),
  });

  async function saveAccount(values: ChartAccountFormValues) {
    if (!canAdd || isSaving) return;
    setIsSaving(true);
    try {
      const saved = await SaveChartAccount(values);
      await queryClient.invalidateQueries({ queryKey: ChartOfAccountsQueryKeys.tree(companyId) });
      setIsDialogOpen(false);
      if (await onSaved(saved.id)) toast.success("Account Title added.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the account."));
    } finally {
      setIsSaving(false);
    }
  }

  return {
    canAdd,
    isDialogOpen: canAdd && isDialogOpen,
    isSaving,
    accountTree: accountTree.data ?? [],
    openDialog: () => { if (canAdd) setIsDialogOpen(true); },
    closeDialog: () => setIsDialogOpen(false),
    saveAccount,
  };
}
