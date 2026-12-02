"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  createAppOpeningItem,
  createExternalOpeningItem,
  createFundOpeningDraft,
  toFundOpeningPayload,
} from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundOpeningData";
import {
  fetchFundOpening,
  fetchFundOpeningCandidates,
  FundMaintenanceQueryKeys,
  saveFundOpening,
  setFundOpeningStatus,
  type Fund,
  type FundOpeningCandidate,
} from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { ApproveApprovalTransaction, DisapproveApprovalTransaction } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import type { FundOpeningDraft, FundOpeningItemDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";
import { getFundOpeningTotals, validateFundOpening } from "@gr8books/frontend/products/books/validations/financial-maintenance/fund-maintenance/FundOpeningValidation";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useApprovalTransactionsForRecord } from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Approval scope of a fund opening: the Fund Maintenance module's Approval Management rules. */
export const FundOpeningModuleCode = "FUND";
export type FundOpeningPendingAction = "submit" | "recall" | "cancel" | "approve" | "disapprove";

/**
 * Existing Fund opening of one fund (decision 2026-12-01): the draft form, its actions and the approval decision.
 * Approval goes through Approval Management (configured rules; self-approval when the rule allows it); there is no
 * direct activation. The server re-validates everything.
 */
export function useFundOpening(fund: Fund, canUpdate: boolean, onFundChanged: () => void) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<FundOpeningDraft>(() => createFundOpeningDraft());
  const [pendingAction, setPendingAction] = useState<FundOpeningPendingAction | null>(null);
  const [reason, setReason] = useState("");

  const openingQuery = useQuery({
    queryKey: FundMaintenanceQueryKeys.opening(activeCompanyId, fund.id),
    queryFn: () => fetchFundOpening(fund.id),
    enabled: activeCompanyId !== null,
  });
  const container = openingQuery.data;
  const opening = container?.opening ?? null;
  const isLive = opening ? ["DRAFT", "FOR_APPROVAL", "APPROVED"].includes(opening.status) : false;
  const isEditable = canUpdate && fund.status === "PENDING" && (opening?.status === "DRAFT" || (!isLive && Boolean(container?.canPrepare)));

  useEffect(() => {
    // A disapproved or cancelled opening is history: a correction starts from its values as a new draft.
    setDraft(createFundOpeningDraft(opening));
  }, [opening]);

  const candidatesQuery = useQuery({
    queryKey: FundMaintenanceQueryKeys.openingCandidates(activeCompanyId, fund.id),
    queryFn: () => fetchFundOpeningCandidates(fund.id),
    enabled: activeCompanyId !== null && isEditable,
  });
  const candidates = useMemo(
    () => (candidatesQuery.data ?? []).filter((candidate) => !draft.items.some((item) => item.voucherId === candidate.id)),
    [candidatesQuery.data, draft.items],
  );

  const approvalsQuery = useApprovalTransactionsForRecord(activeCompanyId, opening?.status === "FOR_APPROVAL");
  const approvalTransaction = opening
    ? approvalsQuery.data?.find((transaction) => transaction.moduleScope === FundOpeningModuleCode && (transaction.referenceId === opening.id || transaction.referenceNo === opening.transactionNo))
    : undefined;
  const currentApproverName = approvalTransaction?.approvers.find((approver) => approver.userId === approvalTransaction.currentApproverId)?.name ?? null;
  const canDecideApproval = Boolean(opening?.status === "FOR_APPROVAL" && approvalTransaction?.canUpdateStatus);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) }),
    ]);
    onFundChanged();
  };

  const saveMutation = useMutation({
    mutationFn: (submit: boolean) => saveFundOpening(fund.id, toFundOpeningPayload(draft, submit)),
    onSuccess: async (result) => {
      toast.success(result.message);
      await refresh();
    },
    onError: (cause) => toast.error(getApiErrorMessage(cause, "Could not save the fund opening.")),
  });
  const statusMutation = useMutation({
    mutationFn: (action: "SUBMIT" | "RECALL" | "CANCEL") => setFundOpeningStatus(fund.id, action, reason.trim() || undefined),
    onSuccess: async (result) => {
      toast.success(result.message);
      await refresh();
    },
    onError: (cause) => toast.error(getApiErrorMessage(cause, "Could not change the fund opening.")),
  });
  const decisionMutation = useMutation({
    mutationFn: ({ action, transactionId }: { action: "approve" | "disapprove"; transactionId: string }) => {
      const payload = { transactionId, data: { remarks: reason.trim() || null } };
      return action === "approve" ? ApproveApprovalTransaction(payload) : DisapproveApprovalTransaction(payload);
    },
    onSuccess: async (_result, { action }) => {
      toast.success(action === "approve" ? "Fund opening approved." : "Fund opening disapproved.");
      await refresh();
    },
    onError: (cause, { action }) => toast.error(getApiErrorMessage(cause, action === "approve" ? "Could not approve the fund opening." : "Could not disapprove the fund opening.")),
  });

  function updateDraft(patch: Partial<FundOpeningDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }
  function updateItem(key: string, patch: Partial<FundOpeningItemDraft>) {
    setDraft((current) => ({ ...current, items: current.items.map((item) => (item.key === key ? { ...item, ...patch } : item)) }));
  }
  function addExternalItem() {
    setDraft((current) => ({ ...current, items: [...current.items, createExternalOpeningItem()] }));
  }
  function addAppItem(candidate: FundOpeningCandidate) {
    setDraft((current) => ({ ...current, items: [...current.items, createAppOpeningItem(candidate)] }));
  }
  function removeItem(key: string) {
    setDraft((current) => ({ ...current, items: current.items.filter((item) => item.key !== key) }));
  }

  /** Save as draft, or open the submit confirmation once the opening is complete and balanced. */
  function save(submit: boolean) {
    const error = validateFundOpening(draft, submit);
    if (error) return void toast.error(error);
    if (submit) return void requestAction("submit");
    saveMutation.mutate(false);
  }

  function requestAction(action: FundOpeningPendingAction) {
    setReason("");
    setPendingAction(action);
  }

  async function confirmPendingAction() {
    const action = pendingAction;
    if (!action) return;
    if (action === "cancel" && opening?.status === "APPROVED" && !reason.trim()) return void toast.error("Enter the reason for cancelling the approved opening.");
    try {
      if (action === "submit") await saveMutation.mutateAsync(true);
      else if (action === "recall") await statusMutation.mutateAsync("RECALL");
      else if (action === "cancel") await statusMutation.mutateAsync("CANCEL");
      else if (approvalTransaction) await decisionMutation.mutateAsync({ action, transactionId: approvalTransaction.id });
      setPendingAction(null);
    } catch {
      // The mutation already showed the server message; keep the dialog open.
    }
  }

  return {
    container,
    opening,
    isLoading: openingQuery.isLoading,
    isError: openingQuery.isError,
    retry: () => void openingQuery.refetch(),
    draft,
    totals: getFundOpeningTotals(draft),
    isEditable,
    candidates,
    isLoadingCandidates: candidatesQuery.isFetching,
    canRecall: canUpdate && opening?.status === "FOR_APPROVAL",
    canCancel: canUpdate && isLive,
    canDecideApproval,
    approvalTransaction,
    currentApproverName,
    isPending: saveMutation.isPending || statusMutation.isPending || decisionMutation.isPending,
    pendingAction,
    reason,
    setReason,
    setPendingAction,
    updateDraft,
    updateItem,
    addExternalItem,
    addAppItem,
    removeItem,
    save,
    requestAction,
    confirmPendingAction,
  };
}
