"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import { useCollectionTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionType";
import type {
  CollectionType,
  CollectionTypeMaintenanceKind,
  CollectionTypeStatusFilter,
} from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingStatusCollectionType, setPendingStatusCollectionType] = useState<CollectionType | null>(null);

  const filteredCollectionTypes = useMemo(() => {
    const normalizedSearch = normalizeLowercaseText(searchTerm);

    return collectionTypes.filter((account) => {
      if (statusFilter && account.status !== statusFilter) {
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
  }, [collectionTypes, searchTerm, statusFilter]);

  function resetFilters() {
    setStatusFilter("Active");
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
    statistics,
    statusFilter,
  };
}
