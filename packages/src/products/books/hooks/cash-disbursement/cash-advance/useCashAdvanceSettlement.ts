"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { fetchPostingAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/charts-of-accounts/ChartOfAccountsLookupApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
export function useCashAdvanceSettlement(id: string) {
  const queryClient = useQueryClient();
  const queryKey = CashAdvanceQueryKeys.settlement(id);
  const summary = useQuery({ queryKey, queryFn: () => fetchCashAdvanceSettlement(id) });
  const accounts = useQuery({ queryKey: CashAdvanceQueryKeys.postingAccounts(), queryFn: () => fetchPostingAccountLookupOptions() });
  const mutation = useMutation({
    mutationFn: async (operation: () => Promise<unknown>) => operation(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      toast.success("Cash Advance updated.");
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const run = (operation: () => Promise<unknown>) => mutation.mutate(operation);
  return { summary, accounts, mutation, run };
}
