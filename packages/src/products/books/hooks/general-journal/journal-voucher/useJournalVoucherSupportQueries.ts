"use client";

import { useQuery } from "@tanstack/react-query";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { GetApprovalTransactions } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { fetchJournalVoucherAuditTrail } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";

export function useJournalVoucherSupportQueries({ activeCompanyId, activeBranchId, voucherId, enabled }: {
  activeCompanyId: number | null;
  activeBranchId: number | null;
  voucherId?: string;
  enabled: boolean;
}) {
  const approvalTransactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: Boolean(voucherId) && enabled && activeCompanyId !== null,
    retry: false,
  });
  const auditTrailQuery = useQuery({
    queryKey: JournalVoucherQueryKeys.auditTrail(activeCompanyId, activeBranchId, voucherId, false),
    queryFn: () => fetchJournalVoucherAuditTrail(voucherId!),
    enabled: Boolean(voucherId) && enabled && activeCompanyId !== null,
    retry: false,
  });
  return { approvalTransactionsQuery, auditTrailQuery };
}
