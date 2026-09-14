"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@/app/src/utils/string.util";
import { useCollectionTypeStore } from "@/app/src/hooks/modules/financial-maintenance/collection-type/useCollectionType";
import type {
  CollectionType,
  CollectionTypeMaintenanceKind,
  CollectionTypeStatusFilter,
  CollectionTypeTypeFilter,
} from "@/app/src/types/modules/financial-maintenance/collection-type/CollectionTypeTypes";

export function useCollectionTypeListPage(kind: CollectionTypeMaintenanceKind = "collection") {
  const {
    addCollectionTypes,
    collectionTypes,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    permissions,
    refreshCollectionTypes,
    statistics,
    updateCollectionTypeStatus,
  } = useCollectionTypeStore(undefined, { kind });
  const [statusFilter, setStatusFilter] = useState<CollectionTypeStatusFilter>("Active");
  const [typeFilter, setTypeFilter] = useState<CollectionTypeTypeFilter>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingStatusCollectionType, setPendingStatusCollectionType] = useState<CollectionType | null>(null);

  const filteredCollectionTypes = useMemo(() => {
    const normalizedSearch = normalizeLowercaseText(searchTerm);

    return collectionTypes.filter((account) => {
      if (statusFilter && account.status !== statusFilter) {
        return false;
      }

      if (typeFilter && account.type !== typeFilter) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      return [
        account.collectionTypeName,
        account.description,
        account.type,
        account.status,
        ...account.generatedAccounts.flatMap((generated) => [generated.accountCode, generated.accountTitle]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);
    });
  }, [collectionTypes, searchTerm, statusFilter, typeFilter]);

  function resetFilters() {
    setStatusFilter("Active");
    setTypeFilter("");
    setSearchTerm("");
  }

  function confirmCollectionTypeStatusChange() {
    if (!pendingStatusCollectionType) {
      return;
    }

    return updateCollectionTypeStatus({
      ...pendingStatusCollectionType,
      status: pendingStatusCollectionType.status === "Active" ? "Inactive" : "Active",
    })
      .then(() => setPendingStatusCollectionType(null))
      .catch(() => undefined);
  }

  return {
    addCollectionTypes,
    confirmCollectionTypeStatusChange,
    confirmStatusChange: confirmCollectionTypeStatusChange,
    collectionTypes,
    filteredCollectionTypes,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    pendingStatusAccount: pendingStatusCollectionType,
    pendingStatusCollectionType,
    permissions,
    query: searchTerm,
    refreshCollectionTypes,
    resetFilters,
    searchTerm,
    setPendingStatusAccount: setPendingStatusCollectionType,
    setPendingStatusCollectionType,
    setQuery: setSearchTerm,
    setSearchTerm,
    setStatusFilter: setStatusFilter as (value: CollectionTypeStatusFilter) => void,
    setTypeFilter: setTypeFilter as (value: CollectionTypeTypeFilter) => void,
    statistics,
    statusFilter,
    typeFilter,
  };
}
