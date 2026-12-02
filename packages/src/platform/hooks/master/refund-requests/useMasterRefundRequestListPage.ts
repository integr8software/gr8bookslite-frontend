"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import {
  MasterRefundRequestPendingRefundMessage,
  MasterRefundRequestTableColumns,
} from "@gr8books/frontend/platform/constants/master/refund-requests/MasterRefundRequestConstants";
import {
  createMasterRefundApprovePayload,
  createMasterRefundRejectPayload,
  getMasterRefundRequestSummary,
  isMasterRefundRetryable,
  toMasterRefundListParams,
} from "@gr8books/frontend/platform/data/master/refund-requests/MasterRefundRequestData";
import {
  ApproveMasterRefundRequest,
  GetMasterRefundRequests,
  RejectMasterRefundRequest,
  RetryMasterRefundRequest,
} from "@gr8books/frontend/platform/services/master/refund-requests/MasterRefundRequestApi";
import { MasterRefundRequestQueryKeys } from "@gr8books/frontend/platform/services/master/refund-requests/MasterRefundRequestQueryKeys";
import type {
  MasterRefundRequestDecision,
  MasterRefundRequestRecord,
  MasterRefundRequestReviewFormValues,
  MasterRefundRequestStatusFilter,
  MasterRefundRequestTableColumnKey,
} from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";
import { MasterRefundRequestReviewSchema } from "@gr8books/frontend/platform/validations/master/refund-requests/MasterRefundRequestReviewValidation";
import { getApiErrorMessage, isUnknownApiOutcome } from "@gr8books/frontend/shared/utils/error.util";

const InitialPagination: PaginationState = { pageIndex: 0, pageSize: 10 };
const EmptyRecords: MasterRefundRequestRecord[] = [];

export function useMasterRefundRequestListPage() {
  const queryClient = useQueryClient();
  const [pagination, setPagination] = useState<PaginationState>(InitialPagination);
  const [statusFilter, setStatusFilterState] = useState<MasterRefundRequestStatusFilter>("PENDING_REVIEW");
  const [review, setReview] = useState<{ requestId: number; form: MasterRefundRequestReviewFormValues } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retryRequestId, setRetryRequestId] = useState<number | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const recordsQuery = useQuery({
    queryKey: MasterRefundRequestQueryKeys.records(statusFilter),
    queryFn: () => GetMasterRefundRequests(toMasterRefundListParams(statusFilter)),
  });
  // The table is filtered server-side, so the cards read the unfiltered list (same cache entry when "ALL" is selected).
  const summaryQuery = useQuery({
    queryKey: MasterRefundRequestQueryKeys.records("ALL"),
    queryFn: () => GetMasterRefundRequests(toMasterRefundListParams("ALL")),
  });
  const records = recordsQuery.data ?? EmptyRecords;
  const summaryRecords = summaryQuery.data ?? EmptyRecords;
  const summary = useMemo(() => getMasterRefundRequestSummary(summaryRecords), [summaryRecords]);
  // Derived from the list so the dialog closes itself once a refetch shows the request is no longer pending.
  const reviewTarget = review ? (records.find((record) => record.id === review.requestId && record.status === "PENDING_REVIEW") ?? null) : null;
  const retryTarget = retryRequestId === null ? null : (records.find((record) => record.id === retryRequestId && isMasterRefundRetryable(record)) ?? null);
  const form = review?.form ?? null;
  const validation = useMemo(
    () => (form ? MasterRefundRequestReviewSchema().safeParse({ ...form, amount: form.amount.trim() === "" ? undefined : Number(form.amount) }) : null),
    [form],
  );
  const fieldError = (field: "amount" | "notes") =>
    validation && !validation.success ? validation.error.issues.find((issue) => issue.path[0] === field)?.message : undefined;
  const columns = useMemo<ColumnDef<MasterRefundRequestRecord>[]>(
    () =>
      MasterRefundRequestTableColumns.map((column) =>
        "key" in column
          ? createColumn(column.key, column.label, column.className)
          : { id: "actions", enableSorting: false, header: column.label, meta: { className: column.className } },
      ),
    [],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    columns,
    data: records,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: { pagination },
  });

  function setStatusFilter(status: MasterRefundRequestStatusFilter) {
    setStatusFilterState(status);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

  function openReview(record: MasterRefundRequestRecord, decision: MasterRefundRequestDecision) {
    setReview({
      requestId: record.id,
      form: { decision, amount: decision === "approve" ? String(record.suggestedAmount) : "", notes: "" },
    });
  }

  function updateForm(values: Partial<MasterRefundRequestReviewFormValues>) {
    setReview((current) => (current ? { ...current, form: { ...current.form, ...values } } : current));
  }

  async function submitReview() {
    if (!review || !reviewTarget || !validation?.success) return;
    const input = validation.data;
    setIsSubmitting(true);
    try {
      if (input.decision === "approve") {
        const result = await ApproveMasterRefundRequest(reviewTarget.id, createMasterRefundApprovePayload(input.amount, input.notes));
        // PENDING means PayMongo's outcome is unknown; the webhook settles it.
        if (result.refundStatus === "PENDING") toast.success(MasterRefundRequestPendingRefundMessage);
        else toast.success("Refund approved.");
      } else {
        await RejectMasterRefundRequest(reviewTarget.id, createMasterRefundRejectPayload(input.notes));
        toast.success("Return request rejected.");
      }
      setReview(null);
    } catch (error) {
      const message = getApiErrorMessage(error, "Review failed. Try again.");
      if (isUnknownApiOutcome(error)) {
        // Money may have moved (e.g. "Refund issued but the item could not be removed"); keep the message on screen.
        toast.error(message, { duration: Infinity });
        setReview(null);
      } else {
        // A 400 keeps the dialog open so the amount can be corrected; a refetch closes it if the request is no longer pending.
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
      await queryClient.invalidateQueries({ queryKey: MasterRefundRequestQueryKeys.all });
    }
  }

  async function confirmRetry() {
    if (!retryTarget) return;
    setIsRetrying(true);
    try {
      const result = await RetryMasterRefundRequest(retryTarget.id);
      if (result.refundStatus === "PENDING") toast.success(MasterRefundRequestPendingRefundMessage);
      else toast.success("Refund retried.");
      setRetryRequestId(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Refund retry failed. Try again."), isUnknownApiOutcome(error) ? { duration: Infinity } : undefined);
      setRetryRequestId(null);
    } finally {
      setIsRetrying(false);
      await queryClient.invalidateQueries({ queryKey: MasterRefundRequestQueryKeys.all });
    }
  }

  return {
    amountError: fieldError("amount"),
    closeRetry: () => setRetryRequestId(null),
    closeReview: () => setReview(null),
    confirmRetry,
    error: recordsQuery.error,
    form,
    isLoading: recordsQuery.isLoading,
    isRetrying,
    isSubmitting,
    isValid: Boolean(validation?.success),
    notesError: fieldError("notes"),
    openRetry: (record: MasterRefundRequestRecord) => setRetryRequestId(record.id),
    openReview,
    retryTarget,
    reviewTarget,
    setStatusFilter,
    statusFilter,
    submitReview,
    summary,
    table,
    updateForm,
  };
}

function createColumn(
  key: MasterRefundRequestTableColumnKey,
  label: string,
  className: string,
): ColumnDef<MasterRefundRequestRecord> {
  return { accessorKey: key, enableSorting: false, header: label, meta: { className } };
}
