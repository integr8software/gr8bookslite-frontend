"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { PcfRfCountSheetResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetModuleCode,
  PcfRfCountSheetStatusLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { isPcfRfCountSheetEditable } from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";
import {
  ApproveApprovalTransaction,
  DisapproveApprovalTransaction,
} from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import {
  fetchPcfRfCountSheetById,
  updatePcfRfCountSheetStatus,
} from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import type { PcfRfCountSheetStatus } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import {
  useApprovalTransactionsForRecord,
  useTransactionApprovalHistory,
} from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Status actions offered outside approval; the backend enforces the same transitions and permissions. */
export type PcfRfCountSheetStatusAction = "recall" | "reopen" | "cancel" | "uncancel";
export type PcfRfCountSheetPendingAction = PcfRfCountSheetStatusAction | "approve" | "disapprove";

const StatusActionTargets: Record<PcfRfCountSheetStatusAction, "DRAFT" | "CANCELLED"> = {
  recall: PcfRfCountSheetResponseDtoStatus.DRAFT,
  reopen: PcfRfCountSheetResponseDtoStatus.DRAFT,
  cancel: "CANCELLED",
  uncancel: PcfRfCountSheetResponseDtoStatus.DRAFT,
};

/** An approved sheet is final (cancel only); uncancel returns to Draft for re-approval. */
export function getPcfRfCountSheetStatusActions(status: PcfRfCountSheetStatus, _approvalEnabled: boolean): PcfRfCountSheetStatusAction[] {
  switch (status) {
    case PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL:
      return ["recall", "cancel"];
    case "DISAPPROVED":
      return ["recall", "cancel"];
    case "APPROVED":
      return ["cancel"];
    case "CANCELLED":
      return ["uncancel"];
    default:
      return [];
  }
}


export function usePcfRfCountSheetViewPage() {
  const { recordId } = useParams<{ recordId: string }>();
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow(PcfRfCountSheetModuleCode);
  const [pendingAction, setPendingAction] = useState<PcfRfCountSheetPendingAction | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");

  const recordQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.record(recordId),
    queryFn: () => fetchPcfRfCountSheetById(recordId),
    retry: false,
  });
  const record = recordQuery.data;
  const approvalTransactionsQuery = useApprovalTransactionsForRecord(activeCompanyId, record?.status === PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL);
  const approvalTransaction = record
    ? approvalTransactionsQuery.data?.find(
        (transaction) =>
          transaction.moduleScope === PcfRfCountSheetModuleCode && (transaction.referenceId === record.id || transaction.referenceNo === record.sheetNo),
      )
    : undefined;
  const approvalHistoryQuery = useTransactionApprovalHistory(PcfRfCountSheetModuleCode, record?.id);

  const refreshAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all }),
      // The list may be kept alive off-screen without remounting, so refetch it even when inactive.
      queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.lists, refetchType: "all" }),
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) }),
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory(PcfRfCountSheetModuleCode, recordId) }),
    ]);

  const statusMutation = useMutation({
    mutationFn: (action: PcfRfCountSheetStatusAction) => updatePcfRfCountSheetStatus(recordId, StatusActionTargets[action]),
    onSuccess: async (updated) => {
      await refreshAll();
      toast.success(`${PcfRfCountSheetFundTypeLabels[updated.fundType]} Count Sheet marked as ${PcfRfCountSheetStatusLabels[updated.status]}.`);
    },
    onError: (cause) => toast.error(getApiErrorMessage(cause, "Could not change the status of this count sheet.")),
  });

  const decisionMutation = useMutation({
    mutationFn: ({ action, transactionId }: { action: "approve" | "disapprove"; transactionId: string }) => {
      const payload = { transactionId, data: { remarks: approvalRemarks.trim() || null } };
      return action === "approve" ? ApproveApprovalTransaction(payload) : DisapproveApprovalTransaction(payload);
    },
    onSuccess: async (_result, { action }) => {
      setApprovalRemarks("");
      await refreshAll();
      toast.success(action === "approve" ? "Transaction approved." : "Transaction disapproved.");
    },
    onError: (cause, { action }) => toast.error(getApiErrorMessage(cause, action === "approve" ? "Could not approve this count sheet." : "Could not disapprove this count sheet.")),
  });

  async function confirmPendingAction() {
    const action = pendingAction;
    if (!action) return;
    try {
      if (action === "approve" || action === "disapprove") {
        if (!approvalTransaction) return;
        await decisionMutation.mutateAsync({ action, transactionId: approvalTransaction.id });
      } else {
        await statusMutation.mutateAsync(action);
      }
      setPendingAction(null);
    } catch {
      // The mutation's onError already reported it; keep the dialog open so the user can retry or cancel.
    }
  }

  return {
    record,
    isLoading: recordQuery.isLoading,
    error: recordQuery.error ? getApiErrorMessage(recordQuery.error, "Could not load this PCF/RF Count Sheet.") : null,
    canEdit: record ? isPcfRfCountSheetEditable(record.status) : false,
    // A sheet with settlement documents cannot be cancelled (the backend refuses it), so Cancel is not offered.
    statusActions: record
      ? getPcfRfCountSheetStatusActions(record.status, hasApprovalSetup).filter((action) => action !== "cancel" || !record.settlementDocuments.length)
      : [],
    hasApprovalSetup,
    approvalTransaction,
    canDecideApproval: Boolean(record?.status === PcfRfCountSheetResponseDtoStatus.FOR_APPROVAL && approvalTransaction?.canUpdateStatus),
    approvalHistory: approvalHistoryQuery.data ?? [],
    isApprovalHistoryLoading: approvalHistoryQuery.isFetching && !approvalHistoryQuery.data,
    approvalRemarks,
    setApprovalRemarks,
    pendingAction,
    requestAction: setPendingAction,
    cancelPendingAction: () => setPendingAction(null),
    confirmPendingAction,
    isActionPending: statusMutation.isPending || decisionMutation.isPending,
  };
}
