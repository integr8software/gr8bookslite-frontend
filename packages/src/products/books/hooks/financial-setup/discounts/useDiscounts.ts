"use client";

import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import {
  createDiscount,
  fetchDiscounts,
  importDiscounts,
  updateDiscount,
} from "@gr8books/frontend/products/books/services/financial-setup/discounts/DiscountsApi";
import { DiscountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/discounts/DiscountsQueryKeys";
import { DiscountsStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import type {
  Discount,
  DiscountsFormValues,
  DiscountsListResult,
  DiscountsPermissions,
  DiscountsStatistics,
  DiscountStoreOptions,
} from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type DiscountStoreState = {
  discounts: Discount[];
  addDiscount: (discount: DiscountsFormValues | Discount) => Promise<Discount>;
  addDiscounts: (discounts: Discount[]) => Promise<Discount[]>;
  updateDiscount: (discount: Discount) => Promise<Discount>;
  permissions: DiscountsPermissions;
  statistics: DiscountsStatistics;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
  refreshDiscounts: () => void;
};

const ReservedRoleDiscountPermissions: DiscountsPermissions = {
  canView: true,
  canCreate: true,
  canUpdate: true,
  canExport: true,
  canImport: true,
};

const EmptyDiscountPermissions: DiscountsPermissions = {
  canView: false,
  canCreate: false,
  canUpdate: false,
  canExport: false,
  canImport: false,
};

const EmptyDiscountStatistics: DiscountsStatistics = {
  totalDiscounts: 0,
  activeDiscounts: 0,
  inactiveDiscounts: 0,
  purchaseDiscounts: 0,
  salesDiscounts: 0,
  percentageDiscounts: 0,
};

export function useDiscountsStore<TSelected = DiscountStoreState>(
  selector?: (state: DiscountStoreState) => TSelected,
  options: DiscountStoreOptions = {},
) {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const discountsQuery = useQuery({
    queryKey: DiscountsQueryKeys.discounts(),
    queryFn: fetchDiscounts,
    refetchOnMount: options.refetchOnMount,
    retry: false,
  });
  const refreshDiscounts = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: DiscountsQueryKeys.all(),
    });
  }, [queryClient]);

  const addDiscountMutation = useMutation({
    mutationFn: createDiscount,
    onSuccess: (savedDiscount) => {
      queryClient.setQueryData<DiscountsListResult>(DiscountsQueryKeys.discounts(), (current) =>
        current && !current.discounts.some((discount) => discount.id === savedDiscount.id)
          ? { ...current, discounts: [...current.discounts, savedDiscount] }
          : current,
      );
      void queryClient.invalidateQueries({
        queryKey: DiscountsQueryKeys.all(),
      });
      const code = savedDiscount.accountCode?.trim();
      const title = savedDiscount.accountTitle?.trim();
      if (code) {
        toast.success(
          savedDiscount.message ||
            `Discount created successfully. Saved with Account Code - Account Title: ${code} - ${title}.`,
        );
      } else {
        toast.success(savedDiscount.message || "Discount created successfully.");
      }
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not create discount. Please try again."));
    },
  });
  const addDiscountsMutation = useMutation({
    mutationFn: importDiscounts,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: DiscountsQueryKeys.all(),
      });
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not import discounts. Please try again."));
    },
  });

  const updateDiscountMutation = useMutation({
    mutationFn: updateDiscount,
    onSuccess: (savedDiscount, updatedDiscount) => {
      const previousDiscount = discountsQuery.data?.discounts.find((discount) => discount.id === updatedDiscount.id);
      const didStatusChange = previousDiscount && previousDiscount.status !== updatedDiscount.status;

      queryClient.setQueryData<DiscountsListResult>(DiscountsQueryKeys.discounts(), (current) =>
        current ? { ...current, discounts: current.discounts.map((discount) => discount.id === savedDiscount.id ? savedDiscount : discount) } : current,
      );
      void queryClient.invalidateQueries({
        queryKey: DiscountsQueryKeys.all(),
      });
      toast.success(
        didStatusChange
          ? `Discount ${updatedDiscount.status === DiscountsStatuses.Active ? "activated" : "deactivated"} successfully.`
          : "Discount updated successfully.",
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update discount. Please try again."));
    },
  });

  const state = useMemo<DiscountStoreState>(() => {
    const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
    const hasReservedRoleAccess = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";
    const data = discountsQuery.data as DiscountsListResult | undefined;

    return {
      discounts: data?.discounts ?? [],
      permissions: hasReservedRoleAccess ? ReservedRoleDiscountPermissions : (data?.permissions ?? EmptyDiscountPermissions),
      statistics: data?.statistics ?? EmptyDiscountStatistics,
      addDiscount: (discount) => addDiscountMutation.mutateAsync(discount),
      addDiscounts: (discounts) => addDiscountsMutation.mutateAsync(discounts),
      updateDiscount: (discount) => updateDiscountMutation.mutateAsync(discount),
      isLoading: discountsQuery.isLoading,
      isRefreshing: discountsQuery.isFetching && !discountsQuery.isLoading,
      lastSyncedAt: discountsQuery.dataUpdatedAt,
      isMutating: addDiscountMutation.isPending || addDiscountsMutation.isPending || updateDiscountMutation.isPending,
      refreshDiscounts,
    };
  }, [
    addDiscountMutation,
    addDiscountsMutation,
    authProfileQuery.data,
    discountsQuery.dataUpdatedAt,
    discountsQuery.data,
    discountsQuery.isFetching,
    discountsQuery.isLoading,
    refreshDiscounts,
    updateDiscountMutation,
  ]);

  return selector ? selector(state) : (state as TSelected);
}
