"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import type {
  DisbursementType,
  DisbursementTypeMaintenanceKind,
  DisbursementTypeStatusFilter,
} from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";

export function useDisbursementTypeListPage(kind: DisbursementTypeMaintenanceKind = "disbursement") {
  const {
    addDisbursementTypes,
    disbursementTypes,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    permissions,
    refreshDisbursementTypes,
    statistics,
    updateDisbursementTypeStatus,
  } = useDisbursementTypeStore(undefined, { kind });
  const [statusFilter, setStatusFilter] = useState<DisbursementTypeStatusFilter>("Active");
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingStatusDisbursementType, setPendingStatusDisbursementType] = useState<DisbursementType | null>(null);

  const filteredDisbursementTypes = useMemo(() => {
    const normalizedSearch = normalizeLowercaseText(searchTerm);

    return disbursementTypes.filter((account) => {
      if (statusFilter && account.status !== statusFilter) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      return [
        account.disbursementTypeName,
        account.description,
        account.type,
        account.status,
        ...account.generatedAccounts.flatMap((generated) => [generated.accountCode, generated.accountTitle]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);
    });
  }, [disbursementTypes, searchTerm, statusFilter]);

  function resetFilters() {
    setStatusFilter("Active");
    setSearchTerm("");
  }

  function confirmDisbursementTypeStatusChange() {
    if (!pendingStatusDisbursementType) {
      return;
    }

    return updateDisbursementTypeStatus({
      ...pendingStatusDisbursementType,
      status: pendingStatusDisbursementType.status === "Active" ? "Inactive" : "Active",
    })
      .then(() => setPendingStatusDisbursementType(null))
      .catch(() => undefined);
  }

  return {
    addDisbursementTypes,
    confirmDisbursementTypeStatusChange,
    confirmStatusChange: confirmDisbursementTypeStatusChange,
    disbursementTypes,
    filteredDisbursementTypes,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    pendingStatusAccount: pendingStatusDisbursementType,
    pendingStatusDisbursementType,
    permissions,
    query: searchTerm,
    refreshDisbursementTypes,
    resetFilters,
    searchTerm,
    setPendingStatusAccount: setPendingStatusDisbursementType,
    setPendingStatusDisbursementType,
    setQuery: setSearchTerm,
    setSearchTerm,
    setStatusFilter: setStatusFilter as (value: DisbursementTypeStatusFilter) => void,
    statistics,
    statusFilter,
  };
}
