"use client";

import { useQuery } from "@tanstack/react-query";
import { GetApprovalTransactionHistory, GetApprovalTransactions } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";

const ModuleScopeRfp = "RFP";

export function useRequestForPaymentSupportQueries({
  activeCompanyId,
  recordId,
  enabled,
}: {
  activeCompanyId: number | null;
  recordId?: string;
  enabled: boolean;
}) {
  const approvalTransactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: Boolean(recordId) && enabled && activeCompanyId !== null,
    retry: false,
  });
  const approvalHistoryQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory(ModuleScopeRfp, recordId),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: ModuleScopeRfp, referenceId: recordId! }),
    enabled: Boolean(recordId) && enabled,
    retry: false,
  });

  return { approvalTransactionsQuery, approvalHistoryQuery };
}
