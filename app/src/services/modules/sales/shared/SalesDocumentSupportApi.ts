import { OrvalApiClient } from "@/app/src/services/shared/api/OrvalApiClient";

export type SalesDocumentApprovalHistoryResponse = {
  history?: {
    createdAt?: string | null;
    submittedAt?: string | null;
    status?: string;
    postedAt?: string | null;
    disapprovedAt?: string | null;
    approvers?: { name: string; sequence: number; status: string; approvedAt?: string | null; remarks?: string | null }[];
  };
};

export type SalesDocumentAuditTrailResponse = {
  events?: { action: string; description: string; actorName: string; timestamp: string }[];
};

export function fetchSalesDocumentApprovalHistory(apiPath: string, recordId: string) {
  return OrvalApiClient<SalesDocumentApprovalHistoryResponse>({
    url: `${apiPath}/${encodeURIComponent(recordId)}/approval-history`,
    method: "GET",
  });
}

export function fetchSalesDocumentAuditTrail(apiPath: string, recordId: string) {
  return OrvalApiClient<SalesDocumentAuditTrailResponse>({
    url: `${apiPath}/${encodeURIComponent(recordId)}/audit-trail`,
    method: "GET",
  });
}
