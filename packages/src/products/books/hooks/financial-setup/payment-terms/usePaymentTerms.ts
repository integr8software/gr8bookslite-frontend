"use client";

import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  createTerm,
  fetchTerms,
  importTerms,
  updateTerm,
} from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsApi";
import { ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { PaymentTermsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsQueryKeys";
import type {
  PaymentTerms,
  PaymentTermsFormValues,
  PaymentTermsPermissions,
  PaymentTermsStatistics,
  PaymentTermsStoreOptions,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type PaymentTermsStoreState = {
  terms: PaymentTerms[];
  addTerm: (term: PaymentTermsFormValues) => Promise<PaymentTerms>;
  addTerms: (terms: PaymentTerms[]) => Promise<PaymentTerms[]>;
  updateTerm: (term: PaymentTerms) => Promise<PaymentTerms>;
  permissions: PaymentTermsPermissions;
  statistics: PaymentTermsStatistics;
  deleteTerm: (termId: string) => void;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
  refreshTerms: () => void;
};

const EmptyTermPermissions: PaymentTermsPermissions = {
  canView: false,
  canCreate: false,
  canUpdate: false,
  canExport: false,
  canImport: false,
};

const ReservedRoleTermPermissions: PaymentTermsPermissions = {
  canView: true,
  canCreate: true,
  canUpdate: true,
  canExport: true,
  canImport: true,
};

const EmptyTermStatistics: PaymentTermsStatistics = {
  totalTerms: 0,
  activeTerms: 0,
  inactiveTerms: 0,
  creditTerms: 0,
  cashTerms: 0,
  codTerms: 0,
  advancePaymentTerms: 0,
  dayTerms: 0,
  monthTerms: 0,
  yearTerms: 0,
};

export function usePaymentTermsStore<TSelected = PaymentTermsStoreState>(
  selector?: (state: PaymentTermsStoreState) => TSelected,
  options: PaymentTermsStoreOptions = {},
) {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const termsQuery = useQuery({
    queryKey: PaymentTermsQueryKeys.terms(),
    queryFn: fetchTerms,
    refetchOnMount: options.refetchOnMount,
    retry: false,
  });
  const refreshTerms = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: PaymentTermsQueryKeys.all(),
    });
  }, [queryClient]);

  const addTermMutation = useMutation({
    mutationFn: createTerm,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: PaymentTermsQueryKeys.all(),
      });
      toast.success("Term created successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not create term definition. Please try again."));
    },
  });
  const addTermsMutation = useMutation({
    mutationFn: importTerms,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: PaymentTermsQueryKeys.all(),
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not import term definitions. Please try again."));
    },
  });

  const updateTermMutation = useMutation({
    mutationFn: updateTerm,
    onSuccess: (_, updatedTerm) => {
      const previousTerm = termsQuery.data?.terms.find((term) => term.id === updatedTerm.id);
      const didStatusChange = previousTerm && previousTerm.status !== updatedTerm.status;

      void queryClient.invalidateQueries({
        queryKey: PaymentTermsQueryKeys.all(),
      });
      toast.success(
        didStatusChange
          ? `Term ${updatedTerm.status === "Active" ? "activated" : "deactivated"} successfully.`
          : "Term updated successfully.",
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update term definition. Please try again."));
    },
  });

  const deleteTermMutation = useMutation({
    mutationFn: async (termId: string) => termId,
    onSuccess: (termId) => {
      queryClient.setQueryData(PaymentTermsQueryKeys.terms(), (current: typeof termsQuery.data) =>
        current
          ? {
              ...current,
              terms: current.terms.filter((term) => term.id !== termId),
            }
          : current,
      );
      toast.success("Term deleted successfully.");
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not delete term definition. Please try again."));
    },
  });

  const state = useMemo<PaymentTermsStoreState>(() => {
    const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
    const hasReservedRoleAccess = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";

    return {
      terms: termsQuery.data?.terms ?? [],
      permissions: hasReservedRoleAccess ? ReservedRoleTermPermissions : (termsQuery.data?.permissions ?? EmptyTermPermissions),
      statistics: termsQuery.data?.statistics ?? EmptyTermStatistics,
      addTerm: (term) => addTermMutation.mutateAsync(term),
      addTerms: (terms) => addTermsMutation.mutateAsync(terms),
      updateTerm: (term) => updateTermMutation.mutateAsync(term),
      deleteTerm: (termId) => deleteTermMutation.mutate(termId),
      isLoading: termsQuery.isLoading,
      isRefreshing: termsQuery.isFetching && !termsQuery.isLoading,
      lastSyncedAt: termsQuery.dataUpdatedAt,
      isMutating: addTermMutation.isPending || addTermsMutation.isPending || updateTermMutation.isPending || deleteTermMutation.isPending,
      refreshTerms,
    };
  }, [
    addTermMutation,
    addTermsMutation,
    authProfileQuery.data,
    deleteTermMutation,
    refreshTerms,
    termsQuery.data,
    termsQuery.dataUpdatedAt,
    termsQuery.isFetching,
    termsQuery.isLoading,
    updateTermMutation,
  ]);

  return selector ? selector(state) : (state as TSelected);
}
