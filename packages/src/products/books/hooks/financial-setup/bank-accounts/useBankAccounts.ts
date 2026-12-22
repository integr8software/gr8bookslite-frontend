"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { createCheckNumberFromBank } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountsData";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import {
  createBank,
  fetchBanks,
  importBanks,
  updateBank,
  updateBankStatus,
} from "@gr8books/frontend/products/books/services/financial-setup/bank-accounts/BankAccountsApi";
import { fetchBankUsedCheckNumbers } from "@gr8books/frontend/products/books/services/financial-setup/bank-accounts/BankAccountsLookupApi";
import { BankAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/bank-accounts/BankAccountsQueryKeys";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import type {
  BankAccounts,
  BankAccountsFormValues,
  BankAccountsPermissions,
  BankAccountsStatistics,
  BankAccountsStoreOptions,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type BankAccountsStoreState = {
  banks: BankAccounts[];
  addBank: (bank: BankAccountsFormValues) => Promise<BankAccounts>;
  addBanks: (banks: BankAccountsFormValues[]) => Promise<BankAccounts[]>;
  updateBank: (bank: BankAccounts) => Promise<BankAccounts>;
  updateBankStatus: (bank: BankAccounts) => Promise<BankAccounts>;
  permissions: BankAccountsPermissions;
  statistics: BankAccountsStatistics;
  refreshBanks: () => void;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
};

export type UsedBankCheckNumbers = {
  byBankId: Map<string, Set<string>>;
  byAccountCode: Map<string, Set<string>>;
  isReady: boolean;
};

export function useUsedBankCheckNumbers(side: "ISSUED" | "RECEIVED", enabled = true): UsedBankCheckNumbers {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const query = useQuery({
    queryKey: BankAccountsQueryKeys.usedCheckNumbers(activeCompanyId, side),
    queryFn: () => fetchBankUsedCheckNumbers(side),
    enabled: enabled && activeCompanyId !== null,
    refetchOnMount: "always",
  });
  return useMemo(() => {
    const byBankId = new Map<string, Set<string>>();
    const byAccountCode = new Map<string, Set<string>>();
    for (const bank of query.data ?? []) {
      const numbers = new Set(bank.checkNumbers);
      byBankId.set(bank.bankId, numbers);
      byAccountCode.set(bank.accountCode, numbers);
    }
    return { byBankId, byAccountCode, isReady: query.isSuccess && !query.isFetching };
  }, [query.data, query.isFetching, query.isSuccess]);
}

export function invalidateUsedBankCheckNumbers(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] === "bank-accounts" && query.queryKey[2] === "used-check-numbers" });
}

export function useNextBankCheckNumber(
  bank: BankAccounts | undefined,
  checkNo: string,
  enabled: boolean,
  onChange: (checkNo: string) => void,
) {
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);
  const usedCheckNumbers = useUsedBankCheckNumbers("RECEIVED", enabled);
  const isWaiting = enabled && Boolean(bank) && !checkNo.trim();

  useEffect(() => {
    if (!isWaiting || !bank || !usedCheckNumbers.isReady) return;
    const number = createCheckNumberFromBank(bank, usedCheckNumbers.byBankId.get(bank.id) ?? new Set<string>());
    if (number) onChangeRef.current(number);
    else toast.error("No available check number in the selected bank series.");
  }, [bank, isWaiting, usedCheckNumbers]);
}

const EmptyBankPermissions: BankAccountsPermissions = {
  canView: false,
  canCreate: false,
  canUpdate: false,
  canExport: false,
  canImport: false,
};

const ReservedRoleBankPermissions: BankAccountsPermissions = {
  canView: true,
  canCreate: true,
  canUpdate: true,
  canExport: true,
  canImport: true,
};

const EmptyBankStatistics: BankAccountsStatistics = {
  totalBanks: 0,
  activeBanks: 0,
  inactiveBanks: 0,
  defaultBanks: 0,
};

export function useBankAccountsStore<TSelected = BankAccountsStoreState>(
  selector?: (state: BankAccountsStoreState) => TSelected,
  options: BankAccountsStoreOptions = {},
) {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const companyId = authProfileQuery.data?.activeCompanyId ?? null;
  const banksQuery = useQuery({
    queryKey: BankAccountsQueryKeys.banks(companyId),
    queryFn: fetchBanks,
    enabled: Boolean(companyId),
    refetchOnMount: options.refetchOnMount,
    retry: false,
  });
  const refreshBanks = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: BankAccountsQueryKeys.banks(companyId),
    });
  }, [companyId, queryClient]);
  const refreshLinkedChartAccounts = useCallback(
    () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ChartOfAccountsQueryKeys.tree(companyId) }),
        queryClient.invalidateQueries({ queryKey: ChartOfAccountsQueryKeys.postingAccounts({}) }),
      ]),
    [companyId, queryClient],
  );
  const addBankMutation = useMutation({
    mutationFn: createBank,
    onSuccess: async () => {
      void queryClient.invalidateQueries({
        queryKey: BankAccountsQueryKeys.all(companyId),
      });
      await refreshLinkedChartAccounts();

      toast.success("Bank account created successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not create bank account. Please try again."));
    },
  });
  const addBanksMutation = useMutation({
    mutationFn: importBanks,
    onSuccess: async () => {
      void queryClient.invalidateQueries({
        queryKey: BankAccountsQueryKeys.all(companyId),
      });
      await refreshLinkedChartAccounts();
      toast.success("Bank accounts imported successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not import bank accounts. Please try again."));
    },
  });
  const updateBankMutation = useMutation({
    mutationFn: updateBank,
    onSuccess: async (_, updatedBank) => {
      void queryClient.invalidateQueries({
        queryKey: BankAccountsQueryKeys.all(companyId),
      });
      await refreshLinkedChartAccounts();
      toast.success(updatedBank.status === "Active" ? "Bank account updated successfully." : "Bank account updated successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update bank account. Please try again."));
    },
  });
  const updateBankStatusMutation = useMutation({
    mutationFn: updateBankStatus,
    onSuccess: async (_, updatedBank) => {
      void queryClient.invalidateQueries({
        queryKey: BankAccountsQueryKeys.all(companyId),
      });
      await refreshLinkedChartAccounts();
      toast.success(`Bank account ${updatedBank.status === "Active" ? "activated" : "inactivated"} successfully.`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update bank account status. Please try again."));
    },
  });
  const state = useMemo<BankAccountsStoreState>(() => {
    const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
    const hasReservedRoleAccess = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";

    return {
      banks: banksQuery.data?.banks ?? [],
      permissions: hasReservedRoleAccess ? ReservedRoleBankPermissions : (banksQuery.data?.permissions ?? EmptyBankPermissions),
      statistics: banksQuery.data?.statistics ?? EmptyBankStatistics,
      addBank: (bank) => addBankMutation.mutateAsync(bank),
      addBanks: (banks) => addBanksMutation.mutateAsync(banks),
      updateBank: (bank) => updateBankMutation.mutateAsync(bank),
      updateBankStatus: (bank) => updateBankStatusMutation.mutateAsync(bank),
      refreshBanks,
      isLoading: banksQuery.isLoading,
      isRefreshing: banksQuery.isFetching && !banksQuery.isLoading,
      lastSyncedAt: banksQuery.dataUpdatedAt,
      isMutating:
        addBankMutation.isPending || addBanksMutation.isPending || updateBankMutation.isPending || updateBankStatusMutation.isPending,
    };
  }, [
    addBankMutation,
    addBanksMutation,
    authProfileQuery.data,
    banksQuery.data,
    banksQuery.dataUpdatedAt,
    banksQuery.isFetching,
    banksQuery.isLoading,
    refreshBanks,
    updateBankMutation,
    updateBankStatusMutation,
  ]);

  return selector ? selector(state) : (state as TSelected);
}
