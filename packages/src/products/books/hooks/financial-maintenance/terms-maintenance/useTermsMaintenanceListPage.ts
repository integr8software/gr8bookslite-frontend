"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import { useTermsMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermsMaintenance";
import type {
  TermsMaintenance,
  TermsMaintenanceDatemodeFilter,
  TermsMaintenanceStatusFilter,
  TermsMaintenanceTypeFilter,
} from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import { TermsMaintenanceTypeLabel } from "@gr8books/frontend/products/books/constants/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";

export function useTermsMaintenanceListPage() {
  const { addTerms, isLoading, isMutating, isRefreshing, lastSyncedAt, permissions, refreshTerms, statistics, terms, updateTerm } =
    useTermsMaintenanceStore();
  const [typeFilter, setTypeFilter] = useState<TermsMaintenanceTypeFilter>("All");
  const [datemodeFilter, setDatemodeFilter] = useState<TermsMaintenanceDatemodeFilter>("All");
  const [statusFilter, setStatusFilter] = useState<TermsMaintenanceStatusFilter>("Active");
  const [query, setQuery] = useState("");
  const [pendingStatusTerm, setPendingStatusTerm] = useState<TermsMaintenance | null>(null);

  const filteredTerms = useMemo(() => {
    const normalizedQuery = normalizeLowercaseText(query);

    return terms.filter((term) => {
      if (typeFilter !== "All" && term.termType !== typeFilter) {
        return false;
      }

      if (datemodeFilter !== "All" && term.datemode !== datemodeFilter) {
        return false;
      }

      if (statusFilter && term.status !== statusFilter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const typeLabel = TermsMaintenanceTypeLabel[term.termType] ?? "";

      return [term.name, typeLabel, term.description, term.datemode, term.period, term.status].join(" ").toLowerCase().includes(normalizedQuery);
    });
  }, [datemodeFilter, query, statusFilter, terms, typeFilter]);

  function resetFilters() {
    setTypeFilter("All");
    setDatemodeFilter("All");
    setStatusFilter("Active");
    setQuery("");
  }

  function confirmTermStatusChange() {
    if (!pendingStatusTerm) {
      return;
    }

    return updateTerm({
      ...pendingStatusTerm,
      status: pendingStatusTerm.status === "Active" ? "Inactive" : "Active",
    })
      .then(() => {
        setPendingStatusTerm(null);
      })
      .catch(() => undefined);
  }

  return {
    confirmTermStatusChange,
    addTerms,
    typeFilter,
    datemodeFilter,
    filteredTerms,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    isMutating,
    pendingStatusTerm,
    permissions,
    query,
    refreshTerms,
    resetFilters,
    setTypeFilter,
    setDatemodeFilter,
    setPendingStatusTerm,
    setQuery,
    setStatusFilter,
    statusFilter,
    statistics,
    terms,
  };
}
