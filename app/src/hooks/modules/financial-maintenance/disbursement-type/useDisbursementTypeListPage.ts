"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@/app/src/utils/string.util";
import { useDisbursementTypeStore } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementType";
import type {
  DisbursementType,
  DisbursementTypeMaintenanceKind,
  DisbursementTypeStatusFilter,
  DisbursementTypeTypeFilter,
} from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeTypes";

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
  const [typeFilter, setTypeFilter] = useState<DisbursementTypeTypeFilter>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [pendingStatusDisbursementType, setPendingStatusDisbursementType] = useState<DisbursementType | null>(null);

  const filteredDisbursementTypes = useMemo(() => {
    const normalizedSearch = normalizeLowercaseText(searchTerm);

    return disbursementTypes.filter((account) => {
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
  }, [disbursementTypes, searchTerm, statusFilter, typeFilter]);

  function resetFilters() {
    setStatusFilter("Active");
    setTypeFilter("");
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
    setTypeFilter: setTypeFilter as (value: DisbursementTypeTypeFilter) => void,
    statistics,
    statusFilter,
    typeFilter,
  };
}
