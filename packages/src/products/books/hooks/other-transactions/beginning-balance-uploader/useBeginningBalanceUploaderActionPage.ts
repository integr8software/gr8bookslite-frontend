"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  BeginningBalanceUploaderLink,
  BeginningBalanceUploaderStatuses,
  getBeginningBalanceUploaderColumnIndex,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import {
  createBeginningBalanceUploaderFormValues,
  createBeginningBalanceUploaderRow,
  getBeginningBalanceUploaderTotals,
  getNextBeginningBalanceUploaderRowId,
  isBeginningBalanceHeaderRow,
  normalizeBeginningBalancePastedCell,
  resolvePastedColumnFields,
} from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import { mergeBeginningBalanceImportRows } from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderImportData";
import {
  createBeginningBalanceUploaderApi,
  fetchBeginningBalanceUploaderById,
  updateBeginningBalanceUploaderApi,
  updateBeginningBalanceUploaderStatusApi,
} from "@gr8books/frontend/products/books/services/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderApi";
import { BeginningBalanceUploaderQueryKeys } from "@gr8books/frontend/products/books/services/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderQueryKeys";
import type {
  BeginningBalanceUploaderActionMode,
  BeginningBalanceUploaderDetailsTab,
  BeginningBalanceUploaderField,
  BeginningBalanceUploaderFormErrors,
  BeginningBalanceUploaderFormValues,
  BeginningBalanceUploaderPasteProgress,
  BeginningBalanceUploaderRow,
  BeginningBalanceUploaderStatus,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import type { ModuleDataEntryCellTarget } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { validateBeginningBalanceUploaderForm } from "@gr8books/frontend/products/books/validations/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderValidation";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useBeginningBalanceUploaderActionPage(
  mode: BeginningBalanceUploaderActionMode,
  recordId?: string,
) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isReadonly = mode === "view";
  const [activeTab, setActiveTab] = useState<BeginningBalanceUploaderDetailsTab>("details");

  const detailQuery = useQuery({
    queryKey: BeginningBalanceUploaderQueryKeys.detail(recordId),
    queryFn: () => (recordId ? fetchBeginningBalanceUploaderById(recordId) : null),
    enabled: Boolean(recordId) && mode !== "add",
  });

  const record = detailQuery.data ?? undefined;
  const isRecordMissing = mode !== "add" && !detailQuery.isLoading && !record;

  const defaultValues = useMemo<BeginningBalanceUploaderFormValues>(() => {
    return createBeginningBalanceUploaderFormValues(record);
  }, [record]);

  const [values, setValues] = useState<BeginningBalanceUploaderFormValues>(defaultValues);
  const [initialValues, setInitialValues] = useState<BeginningBalanceUploaderFormValues>(defaultValues);
  const [errors, setErrors] = useState<BeginningBalanceUploaderFormErrors>({});

  // Synchronize when record is fetched
  useEffect(() => {
    if (mode === "add" || !recordId) return;

    let isMounted = true;
    queueMicrotask(() => {
      if (!isMounted) return;
      if (record) {
        const nextVals = createBeginningBalanceUploaderFormValues(record);
        setValues(nextVals);
        setInitialValues(nextVals);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [mode, record, recordId]);

  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty =
    mode === "add" ? hasModuleDraftChanges(values, initialValues, ["transactionNumber"]) : rawIsDirty;

  // Draft autosave integration
  const draft = useModuleDraft({
    enabled: !isReadonly,
    initialValues,
    isDirty,
    key: createModuleDraftKey({
      mode,
      moduleId: "others:beginning-balance-uploader",
      recordId,
    }),
    setValues,
    values,
  });

  const totals = useMemo(() => getBeginningBalanceUploaderTotals(values.rows), [values.rows]);

  function updateField<Key extends keyof BeginningBalanceUploaderFormValues>(
    field: Key,
    value: BeginningBalanceUploaderFormValues[Key],
  ) {
    if (isReadonly) return;
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => ({ ...prev, [field as string]: undefined }));
    }
  }

  function addRows(count = 1) {
    if (isReadonly) return;
    setValues((prev) => {
      let nextId = Number(getNextBeginningBalanceUploaderRowId(prev.rows));
      const rowsToAdd = Array.from({ length: count }, () =>
        createBeginningBalanceUploaderRow(String(nextId++)),
      );
      return { ...prev, rows: [...prev.rows, ...rowsToAdd] };
    });
  }

  function importRows(rows: BeginningBalanceUploaderRow[]) {
    if (isReadonly || !rows.length) return;
    setValues((prev) => ({ ...prev, rows: mergeBeginningBalanceImportRows(prev.rows, rows) }));
    setErrors((prev) => ({ ...prev, rows: undefined }));
  }

  function deleteRow(rowId: string) {
    if (isReadonly) return;
    setValues((prev) => {
      const rows = prev.rows.filter((row) => row.id !== rowId);
      const nextRows = rows.length
        ? rows
        : [createBeginningBalanceUploaderRow(getNextBeginningBalanceUploaderRowId(prev.rows))];
      return { ...prev, rows: nextRows };
    });
  }

  function updateRow(rowId: string, field: BeginningBalanceUploaderField, value: string) {
    updateRowFields(rowId, { [field]: value });
  }

  function updateRowFields(rowId: string, nextValues: Partial<BeginningBalanceUploaderRow>) {
    if (isReadonly) return;
    setValues((prev) => {
      const nextRows = prev.rows.map((row) =>
        row.id === rowId ? { ...row, ...nextValues } : row,
      );
      return { ...prev, rows: nextRows };
    });
  }

  function duplicateRow(rowId: string) {
    if (isReadonly) return;
    setValues((prev) => {
      const sourceIndex = prev.rows.findIndex((r) => r.id === rowId);
      if (sourceIndex < 0) return prev;
      const duplicate: BeginningBalanceUploaderRow = {
        ...prev.rows[sourceIndex],
        id: getNextBeginningBalanceUploaderRowId(prev.rows),
      };
      const rows = [...prev.rows];
      rows.splice(sourceIndex + 1, 0, duplicate);
      return { ...prev, rows };
    });
  }

  function insertRow(rowId: string, position: "above" | "below") {
    if (isReadonly) return;
    setValues((prev) => {
      const sourceIndex = prev.rows.findIndex((r) => r.id === rowId);
      if (sourceIndex < 0) return prev;
      const rows = [...prev.rows];
      rows.splice(
        sourceIndex + (position === "below" ? 1 : 0),
        0,
        createBeginningBalanceUploaderRow(getNextBeginningBalanceUploaderRowId(prev.rows)),
      );
      return { ...prev, rows };
    });
  }

  function moveRow(fromRowId: string, toRowId: string) {
    if (isReadonly || fromRowId === toRowId) return;
    setValues((prev) => {
      const fromIndex = prev.rows.findIndex((r) => r.id === fromRowId);
      const toIndex = prev.rows.findIndex((r) => r.id === toRowId);
      if (fromIndex < 0 || toIndex < 0) return prev;
      const rows = [...prev.rows];
      const [movedRow] = rows.splice(fromIndex, 1);
      rows.splice(toIndex, 0, movedRow);
      return { ...prev, rows };
    });
  }

  const [pasteProgress, setPasteProgress] = useState<BeginningBalanceUploaderPasteProgress>({
    isPasting: false,
    total: 0,
    processed: 0,
    percent: 0,
  });
  const cancelPasteRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const cancelPaste = useCallback(() => {
    cancelPasteRef.current = true;
  }, []);

  async function pasteRows(target: ModuleDataEntryCellTarget, pastedRows: string[][]) {
    if (isReadonly || !pastedRows.length || pasteProgress.isPasting) return;
    const startColumnIndex = getBeginningBalanceUploaderColumnIndex(
      target.columnId as BeginningBalanceUploaderField,
    );
    const resolvedStartIndex = startColumnIndex >= 0 ? startColumnIndex : 0;

    const hasHeader = isBeginningBalanceHeaderRow(pastedRows[0], resolvedStartIndex);
    const dataRows = hasHeader ? pastedRows.slice(1) : pastedRows;
    const totalCount = dataRows.length;
    if (totalCount === 0) return;

    // Fast synchronous path for small pastes (<= 15 rows)
    if (totalCount <= 15) {
      setValues((prev) => {
        const nextRows = applyPastedRows(prev.rows, pastedRows, target.rowIndex, resolvedStartIndex);
        return { ...prev, rows: nextRows };
      });
      return;
    }

    // Larger pastes: show progress dialog and chunk DOM updates
    cancelPasteRef.current = false;
    setPasteProgress({
      isPasting: true,
      total: totalCount,
      processed: 0,
      percent: 0,
    });

    // Give browser time to paint the loading/progress modal
    await new Promise((resolve) => setTimeout(resolve, 60));

    try {
      const currentRows = values.rows;
      const finalRows = applyPastedRows(
        currentRows,
        pastedRows,
        target.rowIndex,
        resolvedStartIndex,
      );

      // Smooth chunk batches: 5 to 8 steps (e.g. 200 rows per batch for 1,000 rows)
      const batchSize = Math.min(250, Math.max(50, Math.ceil(totalCount / 5)));
      let processed = 0;

      while (processed < totalCount) {
        if (cancelPasteRef.current || !isMountedRef.current) break;

        processed = Math.min(processed + batchSize, totalCount);
        const percent = Math.round((processed / totalCount) * 100);

        if (processed < totalCount) {
          const intermediateRows = [
            ...finalRows.slice(0, target.rowIndex + processed),
            ...currentRows.slice(target.rowIndex + processed),
          ];
          setValues((prev) => ({ ...prev, rows: intermediateRows }));
        } else {
          setValues((prev) => ({ ...prev, rows: finalRows }));
        }

        setPasteProgress({
          isPasting: true,
          total: totalCount,
          processed,
          percent,
        });

        // Yield to browser to paint UI & update progress bar
        await new Promise((resolve) => setTimeout(resolve, 35));
      }

      if (cancelPasteRef.current) {
        toast.error(`Paste cancelled. ${processed.toLocaleString()} rows were inserted.`);
      } else if (isMountedRef.current) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        toast.success(`Successfully pasted ${totalCount.toLocaleString()} rows.`);
      }
    } catch (err) {
      console.error("Paste error:", err);
      toast.error(getApiErrorMessage(err, "Failed to paste data. Please check clipboard format."));
    } finally {
      if (isMountedRef.current) {
        setPasteProgress({
          isPasting: false,
          total: 0,
          processed: 0,
          percent: 0,
        });
      }
    }
  }

  function clearRows() {
    if (isReadonly) return;
    setValues((prev) => ({
      ...prev,
      rows: [createBeginningBalanceUploaderRow("1")],
    }));
  }

  function discardDraft() {
    draft.discardDraft();
    setValues(initialValues);
    setErrors({});
  }

  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  function handleSaveClick() {
    if (validate(BeginningBalanceUploaderStatuses.Posted)) {
      setIsSaveDialogOpen(true);
    }
  }

  function handleCancelSave() {
    setIsSaveDialogOpen(false);
  }

  async function handleConfirmSave() {
    setIsSaveDialogOpen(false);
    await save(BeginningBalanceUploaderStatuses.Posted);
  }

  async function handleConfirmCancel() {
    setIsCancelDialogOpen(false);
    await updateStatus("Cancelled");
  }

  function validate(targetStatus: BeginningBalanceUploaderStatus = BeginningBalanceUploaderStatuses.Posted): boolean {
    const result = validateBeginningBalanceUploaderForm(values, targetStatus);
    setErrors(result.errors);
    if (!result.isValid && result.summaryError) {
      toast.error(result.summaryError);
      return false;
    }
    return result.isValid;
  }

  const saveMutation = useMutation({
    mutationFn: async (targetStatus: BeginningBalanceUploaderStatus) => {
      if (mode === "edit" && recordId) {
        return updateBeginningBalanceUploaderApi(recordId, {
          ...values,
          status: targetStatus,
        });
      }
      return createBeginningBalanceUploaderApi(values, targetStatus);
    },
    onSuccess: (savedRecord, targetStatus) => {
      draft.clearDraft();
      void queryClient.invalidateQueries({ queryKey: BeginningBalanceUploaderQueryKeys.all });
      const actionWord = targetStatus === "Draft" ? "Saved as Draft" : mode === "edit" ? "Updated" : "Saved";
      toast.success(`Beginning Balance Uploader ${actionWord}.`);
      router.push(BeginningBalanceUploaderLink);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save Beginning Balance Uploader.");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (targetStatus: BeginningBalanceUploaderStatus) => {
      if (!recordId) throw new Error("No record ID available.");
      return updateBeginningBalanceUploaderStatusApi(recordId, targetStatus);
    },
    onSuccess: (updatedRecord, targetStatus) => {
      void queryClient.invalidateQueries({ queryKey: BeginningBalanceUploaderQueryKeys.all });
      const actionWord = targetStatus === BeginningBalanceUploaderStatuses.Posted ? BeginningBalanceUploaderStatuses.Posted : targetStatus;
      toast.success(`Beginning Balance Uploader ${actionWord}.`);
      router.push(BeginningBalanceUploaderLink);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update status.");
    },
  });

  const save = useCallback(
    async (targetStatus: BeginningBalanceUploaderStatus) => {
      try {
        await saveMutation.mutateAsync(targetStatus);
        return true;
      } catch {
        return false;
      }
    },
    [saveMutation],
  );

  const updateStatus = useCallback(
    async (targetStatus: BeginningBalanceUploaderStatus) => {
      try {
        await updateStatusMutation.mutateAsync(targetStatus);
        return true;
      } catch {
        return false;
      }
    },
    [updateStatusMutation],
  );

  return {
    activeTab,
    addRows,
    cancelPaste,
    clearRows,
    deleteRow,
    discardDraft,
    duplicateRow,
    errors,
    handleCancelSave,
    handleConfirmCancel,
    handleConfirmSave,
    handleSaveClick,
    hasDiscardableChanges: isDirty,
    insertRow,
    importRows,
    isCancelDialogOpen,
    isLoading: detailQuery.isLoading,
    isMutating: saveMutation.isPending || updateStatusMutation.isPending,
    isReadonly,
    isRecordMissing,
    isSaveDialogOpen,
    isSubmitting: saveMutation.isPending || updateStatusMutation.isPending,
    mode,
    moveRow,
    pasteProgress,
    pasteRows,
    record,
    save,
    saveDraft: () => draft.saveDraft(),
    setActiveTab,
    setIsCancelDialogOpen,
    setIsSaveDialogOpen,
    totals,
    updateField,
    updateRow,
    updateRowFields,
    updateStatus,
    validate,
    values,
  };
}

function applyPastedRows(
  currentRows: BeginningBalanceUploaderRow[],
  pastedRows: string[][],
  startRowIndex: number,
  startColumnIndex: number,
) {
  if (!pastedRows.length) return currentRows;

  const hasHeader = isBeginningBalanceHeaderRow(pastedRows[0], startColumnIndex);
  const dataRows = hasHeader ? pastedRows.slice(1) : pastedRows;
  if (!dataRows.length) return currentRows;

  const targetFields = resolvePastedColumnFields(
    pastedRows[0],
    startColumnIndex,
    hasHeader,
  );

  const nextRows = [...currentRows];
  let nextId = Number(getNextBeginningBalanceUploaderRowId(nextRows));
  while (nextRows.length < startRowIndex + dataRows.length) {
    nextRows.push(createBeginningBalanceUploaderRow(String(nextId++)));
  }

  dataRows.forEach((pastedRow, pastedRowIndex) => {
    const targetRowIndex = startRowIndex + pastedRowIndex;
    const targetRow = { ...nextRows[targetRowIndex] };

    pastedRow.forEach((cellValue, pastedColumnIndex) => {
      const field = targetFields[pastedColumnIndex];
      if (field) {
        const val = normalizeBeginningBalancePastedCell(field, cellValue);
        targetRow[field as keyof BeginningBalanceUploaderRow] = val as never;
        if (field === "accountCode") targetRow.accntCode = val;
        if (field === "accountTitle") targetRow.accntTitle = val;
        if (field === "accntCode") targetRow.accountCode = val;
        if (field === "accntTitle") targetRow.accountTitle = val;
      }
    });

    nextRows[targetRowIndex] = targetRow;
  });

  return nextRows;
}
