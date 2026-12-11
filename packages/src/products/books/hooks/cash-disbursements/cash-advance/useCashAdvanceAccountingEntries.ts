"use client";

import { useState } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { fetchCashAdvanceAccountingEntries } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettlementApi";
import { createCashAdvanceAccountingTabs, selectCashAdvanceAccountingDocument } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceAccountingData";

export function useCashAdvanceAccountingEntries(recordId?: string) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const accessToken = useAppStore((state) => state.accessToken);
  const profile = useAuthProfileQuery({ accessToken });
  const userId = profile.data?.user.id;
  const [selection, setSelection] = useState<{ recordId?: string; key: string } | null>(null);
  const query = useQuery({
    queryKey: CashAdvanceQueryKeys.accountingEntries(companyId, branchId, userId, recordId ?? ""),
    queryFn: recordId && companyId && userId ? () => fetchCashAdvanceAccountingEntries(recordId) : skipToken,
    refetchOnMount: "always",
    retry: (attempt, error) => !isAxiosError(error) || ![401, 403, 404].includes(error.response?.status ?? 0) ? attempt < 2 : false,
  });
  const documents = query.data?.documents ?? [];
  return {
    ...query,
    isLoading: Boolean(recordId) && !profile.isError && (!companyId || !userId || query.isPending),
    isError: profile.isError || query.isError,
    isForbidden: isAxiosError(query.error) && query.error.response?.status === 403,
    selectedDocument: selectCashAdvanceAccountingDocument(documents, selection && selection.recordId === recordId ? selection.key : null),
    tabs: createCashAdvanceAccountingTabs(documents),
    selectDocument: (key: string) => setSelection({ recordId, key }),
    retryLoad: () => profile.isError ? void profile.refetch() : void query.refetch(),
  };
}
