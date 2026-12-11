"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCashAdvanceAdvanceAccountOptions } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

/** Posting accounts for the company Employee Payable fallback used by Cash Advance reimbursements. */
export function useCashAdvanceEmployeePayableAccountOptions(selectedAccountId: string | null) {
  const accounts = useQuery({ queryKey: CashAdvanceQueryKeys.advanceAccountOptions(), queryFn: fetchCashAdvanceAdvanceAccountOptions });
  const options = useMemo<AppAdvancedDropdownOption[]>(() => {
    const items: AppAdvancedDropdownOption[] = (accounts.data ?? []).map((account) => ({
      value: account.accountId,
      name: account.accountTitle,
      label: account.accountCode,
    }));
    if (selectedAccountId && !items.some((option) => option.value === selectedAccountId)) {
      items.unshift({ value: selectedAccountId, name: "Selected account (unavailable)" });
    }
    return items;
  }, [accounts.data, selectedAccountId]);
  return { options, isError: accounts.isError, isLoading: accounts.isLoading };
}
