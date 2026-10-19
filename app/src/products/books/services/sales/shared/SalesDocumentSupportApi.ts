import { OrvalApiClient } from "@/app/src/shared/services/api/OrvalApiClient";
import type {
  SalesApprovalHistoryResponseDto,
  SalesAuditTrailResponseDto,
} from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";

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
