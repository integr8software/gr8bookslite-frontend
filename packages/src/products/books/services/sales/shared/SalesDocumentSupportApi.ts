import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";
import type {
  SalesApprovalHistoryResponseDto,
  SalesAuditTrailResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export function fetchSalesDocumentApprovalHistory(apiPath: string, recordId: string) {
  return OrvalApiClient<SalesApprovalHistoryResponseDto>({
    url: `${apiPath}/${encodeURIComponent(recordId)}/approval-history`,
    method: "GET",
  });
}

export function fetchSalesDocumentAuditTrail(apiPath: string, recordId: string) {
  return OrvalApiClient<SalesAuditTrailResponseDto>({
    url: `${apiPath}/${encodeURIComponent(recordId)}/audit-trail`,
    method: "GET",
  });
}
