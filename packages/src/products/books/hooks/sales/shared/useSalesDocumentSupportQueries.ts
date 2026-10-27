"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchSalesDocumentApprovalHistory,
  fetchSalesDocumentAuditTrail,
} from "@gr8books/frontend/products/books/services/sales/shared/SalesDocumentSupportApi";
import { SalesDocumentQueryKeys } from "@gr8books/frontend/products/books/services/sales/shared/SalesDocumentQueryKeys";

export function useSalesDocumentSupportQueries(apiPath: string, recordId?: string) {
  const approvalQuery = useQuery({
    enabled: Boolean(recordId),
    queryKey: SalesDocumentQueryKeys.approvalHistory(apiPath, recordId),
    queryFn: () => fetchSalesDocumentApprovalHistory(apiPath, recordId!),
    retry: false,
  });
  const auditQuery = useQuery({
    enabled: Boolean(recordId),
    queryKey: SalesDocumentQueryKeys.auditTrail(apiPath, recordId),
    queryFn: () => fetchSalesDocumentAuditTrail(apiPath, recordId!),
    retry: false,
  });

  return { approvalQuery, auditQuery };
}
