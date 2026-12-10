"use client";

import { useState } from "react";
import { useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  ApproveApprovalTransaction,
  DisapproveApprovalTransaction,
  GetApprovalTransactions,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { ApprovedStatus } from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { CashAdvanceRelatedApprovalModules } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { SalesOrderQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-order/SalesOrderQueryKeys";
import { WarehouseInventoryStockQueryKeys } from "@gr8books/frontend/products/books/services/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockQueryKeys";
import type { CashAdvanceRowApproval } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";

export type ApprovalDecisionReference = {
  enabled?: boolean;
  referenceId?: string;
  referenceNo?: string;
};

export function useApprovalDecision({
  enabled,
  moduleScope,
  queryKey,
  referenceId,
  referenceNo,
}: ApprovalDecisionReference & {
  moduleScope: string;
  queryKey: QueryKey;
}) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);
  const transactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(companyId),
    queryFn: GetApprovalTransactions,
    enabled: Boolean(enabled && companyId !== null && referenceId),
    retry: false,
  });
  const transaction = transactionsQuery.data?.find(
    (item) =>
      item.moduleScope === moduleScope &&
      (item.referenceId === referenceId || item.referenceNo === referenceNo),
  );

  async function decide(
    action: "approve" | "disapprove",
    remarks: string,
    cashAdvanceRows?: CashAdvanceRowApproval[],
    options: { limitExceptionAcknowledged?: boolean } = {},
  ) {
    if (!transaction?.canUpdateStatus) return false;

    setIsPending(true);
    try {
      const payload = {
        transactionId: transaction.id,
        data: {
          remarks: remarks.trim() || null,
          ...(action === "approve" && cashAdvanceRows !== undefined ? { cashAdvanceRows } : {}),
          // A Cash Advance submitted above a limit needs the approver's explicit acknowledgement.
          ...(action === "approve" && options.limitExceptionAcknowledged ? { limitExceptionAcknowledged: true } : {}),
        },
      };
      const updatedTransaction = action === "approve"
        ? await ApproveApprovalTransaction(payload)
        : await DisapproveApprovalTransaction(payload);
      queryClient.setQueryData<ApprovalTransactionApiRecord[]>(
        ApprovalManagementQueryKeys.transactions(companyId),
        (transactions = []) => transactions.map((item) => item.id === updatedTransaction.id ? updatedTransaction : item),
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(companyId) }),
        queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory(moduleScope, referenceId) }),
        queryClient.invalidateQueries({ queryKey }),
        ...(moduleScope === "DR" ? [queryClient.invalidateQueries({ queryKey: SalesOrderQueryKeys.orders(companyId) })] : []),
        ...(moduleScope === "DR" ? [queryClient.invalidateQueries({ queryKey: WarehouseInventoryStockQueryKeys.list() })] : []),
        ...(moduleScope === "CV" || moduleScope === "DV" ? [
          queryClient.invalidateQueries({ queryKey: JournalVoucherQueryKeys.all(companyId, branchId) }),
          // Posting or disapproving a voucher closes or reopens the Requests for Payment it pays.
          queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all }),
        ] : []),
        ...(CashAdvanceRelatedApprovalModules.includes(moduleScope) ? [
          queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
        ] : []),
      ]);
      toast.success(
        action === "approve" && updatedTransaction.status !== ApprovedStatus
          ? "Approval recorded. Waiting for the remaining approver(s)."
          : `Transaction ${action === "approve" ? "approved" : "disapproved"}.`,
      );
      return true;
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, action === "approve" ? "Unable to approve this transaction." : "Unable to disapprove this transaction."));
      return false;
    } finally {
      setIsPending(false);
    }
  }

  return { canDecide: Boolean(enabled && transaction?.canUpdateStatus), decide, isPending, transaction };
}
