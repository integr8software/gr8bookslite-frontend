"use client";

import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { VehicleTypesModuleCode } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import {
  createVehicleType,
  fetchVehicleTypeOptions,
  fetchVehicleTypes,
  updateVehicleType,
  updateVehicleTypeStatus,
} from "@gr8books/frontend/products/books/services/delivery-vehicle-management/vehicle-types/VehicleTypesApi";
import { VehicleTypesQueryKeys } from "@gr8books/frontend/products/books/services/delivery-vehicle-management/vehicle-types/VehicleTypesQueryKeys";
import type {
  VehicleTypeFormValues,
  VehicleTypePermissions,
  VehicleTypeRecord,
  VehicleTypeStatistics,
  VehicleTypeStatus,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";

const EmptyPermissions: VehicleTypePermissions = { canView: false, canCreate: false, canUpdate: false, canExport: false };
const ReservedRolePermissions: VehicleTypePermissions = { canView: true, canCreate: true, canUpdate: true, canExport: true };
const EmptyStatistics: VehicleTypeStatistics = { totalVehicleTypes: 0, activeVehicleTypes: 0, inactiveVehicleTypes: 0 };

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function useVehicleTypesStore() {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const listQuery = useQuery({
    queryKey: VehicleTypesQueryKeys.list(),
    queryFn: fetchVehicleTypes,
    retry: false,
  });
  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: VehicleTypesQueryKeys.all() });
  }, [queryClient]);

  const createMutation = useMutation({
    mutationFn: createVehicleType,
    onSuccess: () => {
      invalidate();
      toast.success("Vehicle type created successfully.");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Could not create vehicle type. Please try again.")),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: VehicleTypeFormValues }) => updateVehicleType(id, values),
    onSuccess: () => {
      invalidate();
      toast.success("Vehicle type updated successfully.");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Could not update vehicle type. Please try again.")),
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: VehicleTypeStatus }) => updateVehicleTypeStatus(id, status),
    onSuccess: (saved) => {
      invalidate();
      toast.success(`Vehicle type ${saved.status === "Active" ? "activated" : "deactivated"} successfully.`);
    },
    onError: (error) => toast.error(getErrorMessage(error, "Could not change vehicle type status. Please try again.")),
  });

  return useMemo(() => {
    const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
    const hasReservedRoleAccess = effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN";

    return {
      vehicleTypes: listQuery.data?.vehicleTypes ?? ([] as VehicleTypeRecord[]),
      statistics: listQuery.data?.statistics ?? EmptyStatistics,
      permissions: hasReservedRoleAccess ? ReservedRolePermissions : (listQuery.data?.permissions ?? EmptyPermissions),
      isLoading: listQuery.isLoading,
      isRefreshing: listQuery.isFetching && !listQuery.isLoading,
      lastSyncedAt: listQuery.dataUpdatedAt,
      isMutating: createMutation.isPending || updateMutation.isPending || statusMutation.isPending,
      addVehicleType: (values: VehicleTypeFormValues) => createMutation.mutateAsync(values),
      updateVehicleType: (id: string, values: VehicleTypeFormValues) => updateMutation.mutateAsync({ id, values }),
      updateVehicleTypeStatus: (id: string, status: VehicleTypeStatus) => statusMutation.mutateAsync({ id, status }),
      refreshVehicleTypes: invalidate,
    };
  }, [authProfileQuery.data, createMutation, invalidate, listQuery, statusMutation, updateMutation]);
}

/** Active vehicle types for transaction dropdowns (no DVT view permission required). */
export function useVehicleTypeOptions() {
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const optionsQuery = useQuery({
    queryKey: VehicleTypesQueryKeys.options(),
    queryFn: fetchVehicleTypeOptions,
    retry: false,
  });
  const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
  const canCreate =
    effectiveRole === "ADMIN" ||
    effectiveRole === "SUPER_ADMIN" ||
    hasModulePermission(GetAuthProfileAccess(authProfileQuery.data)?.permissions, VehicleTypesModuleCode, "create");

  return { vehicleTypeOptions: optionsQuery.data ?? [], isLoading: optionsQuery.isLoading, canCreate };
}

function hasModulePermission(permissions: unknown[] | undefined, moduleCode: string, action: string) {
  return (permissions ?? []).some((permission) => {
    if (typeof permission === "string") return permission === `${moduleCode}:${action}`;
    if (!permission || typeof permission !== "object") return false;
    const record = permission as { action?: unknown; code?: unknown; permissionCode?: unknown };
    return (record.code ?? record.permissionCode) === moduleCode && record.action === action;
  });
}
