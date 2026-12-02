import type { MasterRefundRequestStatusFilter } from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";

export const MasterRefundRequestQueryKeys = {
  all: ["master-refund-requests"] as const,
  records: (status: MasterRefundRequestStatusFilter) => ["master-refund-requests", "records", status] as const,
};
