"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import type {
  BankAccounts,
  BankAccountsStatusFilter,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";

export function useBankAccountsListPage() {
  const { addBanks, banks, isLoading, isMutating, isRefreshing, lastSyncedAt, permissions, refreshBanks, statistics, updateBankStatus } =
    useBankAccountsStore();
  const [statusFilter, setStatusFilter] = useState<BankAccountsStatusFilter>("");
  const [query, setQuery] = useState("");
  const [pendingStatusBank, setPendingStatusBank] = useState<BankAccounts | null>(null);
  const filteredBanks = useMemo(() => {
    const normalizedQuery = normalizeLowercaseText(query);

    return banks.filter((bank) => {
      if (statusFilter && bank.status !== statusFilter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return [bank.bankName, bank.branch, bank.accountNumber, bank.accountTitle, bank.accountCode, bank.currencyCode, bank.status]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [banks, query, statusFilter]);

  function resetFilters() {
    setStatusFilter("");
    setQuery("");
  }

  function confirmBankStatusChange() {
    if (!pendingStatusBank) {
      return;
    }

    return updateBankStatus({
      ...pendingStatusBank,
      status: pendingStatusBank.status === "Active" ? "Inactive" : "Active",
    })
      .then(() => setPendingStatusBank(null))
      .catch(() => undefined);
  }

  return {
    addBanks,
    banks,
    confirmBankStatusChange,
    filteredBanks,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    pendingStatusBank,
    permissions,
    query,
    refreshBanks,
    resetFilters,
    setPendingStatusBank,
    setQuery,
    setStatusFilter: setStatusFilter as (value: BankAccountsStatusFilter) => void,
    statistics,
    statusFilter,
  };
}
