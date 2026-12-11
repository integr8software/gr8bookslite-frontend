"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { createCheckNumberFromBank, getBankCheckNumberKey } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountsData";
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

type BankCheckReceiptPage = {
  receipts: Array<{ fromBank?: string | null; bankName?: string | null; details: Array<{ checkNo?: string | null }> }>;
  pagination: { totalPages: number };
};

export function useNextBankCheckNumber(
  bank: BankAccounts | undefined,
  checkNo: string,
  enabled: boolean,
  fetchPage: (query: { page: number; limit: number }) => Promise<BankCheckReceiptPage>,
  onChange: (checkNo: string) => void,
) {
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    if (!enabled || !bank || checkNo.trim()) return;
    let cancelled = false;
    const generate = async () => {
      const used = new Set<string>();
      let page = 1;
      let totalPages = 1;
      do {
        const response = await fetchPage({ page, limit: 500 });
        for (const receipt of response.receipts) {
          if (receipt.fromBank !== bank.id && (receipt.fromBank || receipt.bankName?.trim().toLowerCase() !== bank.bankName.trim().toLowerCase())) continue;
          for (const detail of receipt.details) {
            if (detail.checkNo?.trim()) used.add(getBankCheckNumberKey(detail.checkNo));
          }
        }
        totalPages = response.pagination.totalPages;
        page += 1;
      } while (page <= totalPages);
      return createCheckNumberFromBank(bank, used);
    };
    void generate().then((number) => {
      if (cancelled) return;
      if (number) onChangeRef.current(number);
      else toast.error("No available check number in the selected bank series.");
    }).catch(() => {
      if (!cancelled) toast.error("Could not generate a check number from the selected bank.");
    });
    return () => { cancelled = true; };
  }, [bank, checkNo, enabled, fetchPage]);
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
