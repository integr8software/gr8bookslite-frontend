"use client";

import { useMemo, useState } from "react";
import { useVehicleTypesStore } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/vehicle-types/useVehicleTypeStore";
import type {
  VehicleTypeRecord,
  VehicleTypeStatusFilter,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";

export function useVehicleTypesListPage() {
  const store = useVehicleTypesStore();
  const [statusFilter, setStatusFilter] = useState<VehicleTypeStatusFilter>("Active");
  const [query, setQuery] = useState("");
  const [pendingStatusVehicleType, setPendingStatusVehicleType] = useState<VehicleTypeRecord | null>(null);

  const filteredVehicleTypes = useMemo(() => {
    const normalizedQuery = normalizeLowercaseText(query);

    return store.vehicleTypes.filter((vehicleType) => {
      if (statusFilter && vehicleType.status !== statusFilter) return false;
      if (!normalizedQuery) return true;
      return [vehicleType.code, vehicleType.name, vehicleType.description, vehicleType.status].join(" ").toLowerCase().includes(normalizedQuery);
    });
  }, [query, statusFilter, store.vehicleTypes]);

  function resetFilters() {
    setStatusFilter("Active");
    setQuery("");
  }

  function confirmStatusChange() {
    if (!pendingStatusVehicleType) return;

    return store
      .updateVehicleTypeStatus(pendingStatusVehicleType.id, pendingStatusVehicleType.status === "Active" ? "Inactive" : "Active")
      .then(() => setPendingStatusVehicleType(null))
      .catch(() => undefined);
  }

  return {
    ...store,
    confirmStatusChange,
    filteredVehicleTypes,
    hasActiveFilters: query.trim().length > 0 || statusFilter !== "Active",
    pendingStatusVehicleType,
    query,
    resetFilters,
    setPendingStatusVehicleType,
    setQuery,
    setStatusFilter,
    statusFilter,
  };
}
