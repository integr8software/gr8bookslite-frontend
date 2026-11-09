"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useApprovalTransactionsForRecord } from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";
import {
  fetchSalesDocumentApprovalHistory,
  fetchSalesDocumentAuditTrail,
} from "@gr8books/frontend/products/books/services/sales/shared/SalesDocumentSupportApi";
import { SalesDocumentQueryKeys } from "@gr8books/frontend/products/books/services/sales/shared/SalesDocumentQueryKeys";

export function useSalesDocumentSupportQueries(apiPath: string, recordId?: string, moduleCode?: string) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const routingQuery = useApprovalTransactionsForRecord(activeCompanyId, Boolean(moduleCode && recordId));
  const approvalQuery = useQuery({
    enabled: Boolean(recordId) && (!moduleCode || routingQuery.isSuccess),
    queryKey: [...SalesDocumentQueryKeys.approvalHistory(apiPath, recordId), ...(moduleCode ? [routingQuery.dataUpdatedAt] : [])],
    queryFn: () => fetchSalesDocumentApprovalHistory(apiPath, recordId!),
    retry: false,
  });
  const auditQuery = useQuery({
    enabled: Boolean(recordId),
    queryKey: SalesDocumentQueryKeys.auditTrail(apiPath, recordId),
    queryFn: () => fetchSalesDocumentAuditTrail(apiPath, recordId!),
    retry: false,
  });

  return { approvalQuery, auditQuery, routingQuery };
}
