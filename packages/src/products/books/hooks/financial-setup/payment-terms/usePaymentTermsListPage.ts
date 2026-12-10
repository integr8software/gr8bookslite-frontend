"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import { usePaymentTermsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTerms";
import type {
  PaymentTerms,
  PaymentTermsDatemodeFilter,
  PaymentTermsStatusFilter,
  PaymentTermsTypeFilter,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { PaymentTermsTypeLabel } from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";

export function usePaymentTermsListPage() {
  const { addTerms, isLoading, isMutating, isRefreshing, lastSyncedAt, permissions, refreshTerms, statistics, terms, updateTerm } =
    usePaymentTermsStore();
  const [typeFilter, setTypeFilter] = useState<PaymentTermsTypeFilter>("All");
  const [datemodeFilter, setDatemodeFilter] = useState<PaymentTermsDatemodeFilter>("All");
  const [statusFilter, setStatusFilter] = useState<PaymentTermsStatusFilter>("Active");
  const [query, setQuery] = useState("");
  const [pendingStatusTerm, setPendingStatusTerm] = useState<PaymentTerms | null>(null);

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

      const typeLabel = PaymentTermsTypeLabel[term.termType] ?? "";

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
