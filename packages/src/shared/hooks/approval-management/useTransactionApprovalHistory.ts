"use client";
import { useQuery } from "@tanstack/react-query";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
export function useTransactionApprovalHistory(moduleId?: string, referenceId?: string) {
  return useQuery({
    queryKey: ApprovalManagementQueryKeys.transactionHistory(moduleId, referenceId),
    queryFn: () => GetApprovalTransactionHistory({ moduleId: moduleId!, referenceId: referenceId! }),
    enabled: Boolean(moduleId && referenceId),
  });
}
export function useApprovalTransactionsForRecord(companyId: number | null, hasRecord: boolean) {
  return useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(companyId),
    queryFn: GetApprovalTransactions,
    enabled: companyId !== null && hasRecord,
    placeholderData: [],
  });
}
