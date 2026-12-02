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
import { WorkspaceReturnRequestTableColumns } from "@gr8books/frontend/platform/constants/workspace/return-and-refund/WorkspaceReturnAndRefundConstants";
import {
  createWorkspaceReturnRequestPayload,
  getWorkspaceReturnAndRefundSummary,
} from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import {
  CancelWorkspaceReturnRequest,
  CreateWorkspaceReturnRequest,
  GetWorkspaceReturnAndRefund,
} from "@gr8books/frontend/platform/services/workspace/return-and-refund/WorkspaceReturnAndRefundApi";
import { WorkspaceReturnAndRefundQueryKeys } from "@gr8books/frontend/platform/services/workspace/return-and-refund/WorkspaceReturnAndRefundQueryKeys";
import type {
  WorkspaceReturnAndRefundData,
  WorkspaceReturnRequestFormValues,
  WorkspaceReturnRequestRecord,
  WorkspaceReturnRequestTableColumnKey,
} from "@gr8books/frontend/platform/types/workspace/return-and-refund/WorkspaceReturnAndRefundTypes";
import { WorkspaceReturnRequestSchema } from "@gr8books/frontend/platform/validations/workspace/return-and-refund/WorkspaceReturnRequestValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const InitialPagination: PaginationState = { pageIndex: 0, pageSize: 5 };
const EmptyData: WorkspaceReturnAndRefundData = { requests: [], returnableItems: [] };
const InitialFormValues: WorkspaceReturnRequestFormValues = {
  itemKey: "",
  targetId: null,
  reason: "REQUESTED_BY_CUSTOMER",
  notes: "",
};

export function useWorkspaceReturnAndRefundPage() {
  const queryClient = useQueryClient();
  const [pagination, setPagination] = useState<PaginationState>(InitialPagination);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [form, setForm] = useState<WorkspaceReturnRequestFormValues>(InitialFormValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<WorkspaceReturnRequestRecord | null>(null);
  const [isCanceling, setIsCanceling] = useState(false);
  const recordsQuery = useQuery({
    queryKey: WorkspaceReturnAndRefundQueryKeys.records(),
    queryFn: GetWorkspaceReturnAndRefund,
  });
  const data = recordsQuery.data ?? EmptyData;
  const selectedItem = data.returnableItems.find((item) => item.key === form.itemKey) ?? null;
  const validation = useMemo(
    () =>
      selectedItem
        ? WorkspaceReturnRequestSchema(selectedItem.targets.length).safeParse({
            paymentAttemptId: selectedItem.paymentAttemptId,
            targetId: form.targetId ?? undefined,
            reason: form.reason,
            notes: form.notes,
          })
        : null,
    [form.notes, form.reason, form.targetId, selectedItem],
  );
  const notesError = validation && !validation.success ? validation.error.issues.find((issue) => issue.path[0] === "notes")?.message : undefined;
  const columns = useMemo<ColumnDef<WorkspaceReturnRequestRecord>[]>(
    () =>
      WorkspaceReturnRequestTableColumns.map((column) =>
        "key" in column
          ? createColumn(column.key, column.label, column.className)
          : { id: "actions", enableSorting: false, header: column.label, meta: { className: column.className } },
      ),
    [],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    columns,
    data: data.requests,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: { pagination },
  });
  const summary = useMemo(() => getWorkspaceReturnAndRefundSummary(data.requests), [data.requests]);

  function openDialog() {
    setForm({ ...InitialFormValues, itemKey: data.returnableItems[0]?.key ?? "" });
    setIsDialogOpen(true);
  }

  function updateForm(values: Partial<WorkspaceReturnRequestFormValues>) {
    setForm((current) => ({ ...current, ...values }));
  }

  async function submitRequest() {
    if (!selectedItem || !validation?.success) return;
    setIsSubmitting(true);
    try {
      await CreateWorkspaceReturnRequest(createWorkspaceReturnRequestPayload(selectedItem, form));
      setIsDialogOpen(false);
      toast.success("Return request submitted for review.");
      await queryClient.invalidateQueries({ queryKey: WorkspaceReturnAndRefundQueryKeys.all });
    } catch (error) {
      // A 409 means a request is already pending; the dialog stays open either way.
      toast.error(getApiErrorMessage(error, "Return request failed. Try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function confirmCancel() {
    if (!cancelTarget) return;
    setIsCanceling(true);
    try {
      await CancelWorkspaceReturnRequest(cancelTarget.id);
      setCancelTarget(null);
      toast.success("Return request canceled.");
      await queryClient.invalidateQueries({ queryKey: WorkspaceReturnAndRefundQueryKeys.all });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not cancel the request. Try again."));
    } finally {
      setIsCanceling(false);
    }
  }

  return {
    cancelTarget,
    closeCancel: () => setCancelTarget(null),
    closeDialog: () => setIsDialogOpen(false),
    confirmCancel,
    error: recordsQuery.error,
    form,
    isCanceling,
    isDialogOpen,
    isLoading: recordsQuery.isLoading,
    isSubmitting,
    isValid: Boolean(validation?.success),
    notesError,
    openDialog,
    requestCancel: setCancelTarget,
    returnableItems: data.returnableItems,
    selectedItem,
    submitRequest,
    summary,
    table,
    updateForm,
  };
}

function createColumn(
  key: WorkspaceReturnRequestTableColumnKey,
  label: string,
  className: string,
): ColumnDef<WorkspaceReturnRequestRecord> {
  return { accessorKey: key, enableSorting: false, header: label, meta: { className } };
}
