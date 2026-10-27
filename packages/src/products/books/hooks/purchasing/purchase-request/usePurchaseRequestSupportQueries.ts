"use client";

import { useQuery } from "@tanstack/react-query";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { GetApprovalTransactions } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { fetchPurchaseRequestAuditTrail } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestApi";
import { PurchaseRequestQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-request/PurchaseRequestQueryKeys";

export function usePurchaseRequestSupportQueries({
  activeCompanyId,
  requestId,
  enabled,
}: {
  activeCompanyId: number | null;
  requestId?: string;
  enabled: boolean;
}) {
  const approvalTransactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: Boolean(requestId) && enabled && activeCompanyId !== null,
    retry: false,
  });
  const auditTrailQuery = useQuery({
    queryKey: PurchaseRequestQueryKeys.auditTrail(requestId, false),
    queryFn: () => fetchPurchaseRequestAuditTrail(requestId!),
    enabled: Boolean(requestId) && enabled,
    retry: false,
  });

  return { approvalTransactionsQuery, auditTrailQuery };
}
