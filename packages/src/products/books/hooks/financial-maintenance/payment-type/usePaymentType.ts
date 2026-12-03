"use client";

import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import {
  createPaymentType,
  fetchPaymentTypes,
  importPaymentTypes,
  updatePaymentType,
} from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeApi";
import { PaymentTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeQueryKeys";
import type {
  PaymentTypePermissions,
  PaymentTypeRecord,
  PaymentTypeStatistics,
  PaymentTypeStoreOptions,
} from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type PaymentTypeStoreState = {
  paymentTypes: PaymentTypeRecord[];
  addPaymentType: (paymentType: PaymentTypeRecord) => Promise<PaymentTypeRecord>;
  addPaymentTypes: (paymentTypes: PaymentTypeRecord[]) => Promise<PaymentTypeRecord[]>;
  updatePaymentType: (paymentType: PaymentTypeRecord) => Promise<PaymentTypeRecord>;
  reorderPaymentTypes: (paymentTypes: PaymentTypeRecord[]) => Promise<PaymentTypeRecord[]>;
  permissions: PaymentTypePermissions;
  statistics: PaymentTypeStatistics;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
  refreshPaymentTypes: () => void;
};

const EmptyPaymentTypePermissions: PaymentTypePermissions = {
  canView: false,
  canCreate: false,
  canUpdate: false,
  canExport: false,
  canImport: false,
};

const ReservedRolePaymentTypePermissions: PaymentTypePermissions = {
  canView: true,
  canCreate: true,
  canUpdate: true,
  canExport: true,
  canImport: true,
};

const EmptyPaymentTypeStatistics: PaymentTypeStatistics = {
  totalPaymentTypes: 0,
  activePaymentTypes: 0,
  inactivePaymentTypes: 0,
  cashPaymentTypes: 0,
  bankTransferPaymentTypes: 0,
  checkPaymentTypes: 0,
  digitalWalletPaymentTypes: 0,
  debitMemoPaymentTypes: 0,
};

export function usePaymentTypeStore<TSelected = PaymentTypeStoreState>(
  selector?: (state: PaymentTypeStoreState) => TSelected,
  options: PaymentTypeStoreOptions = {},
) {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const paymentTypesQuery = useQuery({
    queryKey: PaymentTypeQueryKeys.paymentTypes(),
    queryFn: () => fetchPaymentTypes(),
    refetchOnMount: options.refetchOnMount,
    retry: false,
  });
  const refreshPaymentTypes = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: PaymentTypeQueryKeys.all(),
    });
  }, [queryClient]);

  const addPaymentTypeMutation = useMutation({
    mutationFn: createPaymentType,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: PaymentTypeQueryKeys.all(),
      });
      toast.success("Payment type created successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not create payment type. Please try again."));
    },
  });

  const addPaymentTypesMutation = useMutation({
    mutationFn: importPaymentTypes,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: PaymentTypeQueryKeys.all(),
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not import payment types. Please try again."));
    },
  });

  const updatePaymentTypeMutation = useMutation({
    mutationFn: updatePaymentType,
    onSuccess: (_, updatedPaymentType) => {
      const previousPaymentType = paymentTypesQuery.data?.paymentTypes.find((paymentType) => paymentType.id === updatedPaymentType.id);
      const didStatusChange = previousPaymentType && previousPaymentType.status !== updatedPaymentType.status;

      void queryClient.invalidateQueries({
        queryKey: PaymentTypeQueryKeys.all(),
      });
      toast.success(
        didStatusChange
          ? `Payment type ${updatedPaymentType.status === "Active" ? "activated" : "deactivated"} successfully.`
          : "Payment type updated successfully.",
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update payment type. Please try again."));
    },
  });

  const reorderPaymentTypesMutation = useMutation({
    mutationFn: (paymentTypes: PaymentTypeRecord[]) => Promise.all(paymentTypes.map(updatePaymentType)),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: PaymentTypeQueryKeys.all(),
      });
      toast.success("Payment type order updated successfully.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update payment type order. Please try again."));
    },
  });

  const state = useMemo<PaymentTypeStoreState>(() => {
    const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
    const hasReservedRoleAccess = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";

    return {
      addPaymentType: (paymentType) => addPaymentTypeMutation.mutateAsync(paymentType),
      addPaymentTypes: (paymentTypes) => addPaymentTypesMutation.mutateAsync(paymentTypes),
      isLoading: paymentTypesQuery.isLoading,
      isRefreshing: paymentTypesQuery.isFetching && !paymentTypesQuery.isLoading,
      lastSyncedAt: paymentTypesQuery.dataUpdatedAt,
      isMutating:
        addPaymentTypeMutation.isPending ||
        addPaymentTypesMutation.isPending ||
        reorderPaymentTypesMutation.isPending ||
        updatePaymentTypeMutation.isPending,
      paymentTypes: paymentTypesQuery.data?.paymentTypes ?? [],
      permissions: hasReservedRoleAccess
        ? ReservedRolePaymentTypePermissions
        : (paymentTypesQuery.data?.permissions ?? EmptyPaymentTypePermissions),
      refreshPaymentTypes,
      reorderPaymentTypes: (paymentTypes) => reorderPaymentTypesMutation.mutateAsync(paymentTypes),
      statistics: paymentTypesQuery.data?.statistics ?? EmptyPaymentTypeStatistics,
      updatePaymentType: (paymentType) => updatePaymentTypeMutation.mutateAsync(paymentType),
    };
  }, [
    addPaymentTypeMutation,
    addPaymentTypesMutation,
    authProfileQuery.data,
    paymentTypesQuery.data,
    paymentTypesQuery.dataUpdatedAt,
    paymentTypesQuery.isFetching,
    paymentTypesQuery.isLoading,
    refreshPaymentTypes,
    reorderPaymentTypesMutation,
    updatePaymentTypeMutation,
  ]);

  return selector ? selector(state) : (state as TSelected);
}
