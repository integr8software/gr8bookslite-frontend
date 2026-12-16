"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { PurchaseJournalHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import {
  createPurchaseJournalFormValues,
  createPurchaseJournalInitialValues,
  getPurchaseJournalDueDate,
  getPurchaseJournalTotals,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalData";
import {
  createPurchaseJournal,
  discardPurchaseJournalDraft,
  fetchPurchaseJournalById,
  fetchPurchaseJournalTransactionNumber,
  updatePurchaseJournal,
  updatePurchaseJournalStatus,
} from "@gr8books/frontend/products/books/services/purchasing/purchase-journal/PurchaseJournalApi";
import { PurchaseJournalQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-journal/PurchaseJournalQueryKeys";
import { applyPurchaseJournalAssistantPrefill } from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalAssistantPrefillData";
import { TakeAiAssistantPurchaseJournalPrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type {
  PurchaseJournalAccountingEntry,
  PurchaseJournalFieldUpdater,
  PurchaseJournalFormErrors,
  PurchaseJournalFormMode,
  PurchaseJournalFormValues,
  PurchaseJournalStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import { validatePurchaseJournalForm } from "@gr8books/frontend/products/books/validations/purchasing/purchase-journal/PurchaseJournalValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function usePurchaseJournalFormPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const isAssistantRequest = searchParams.get("assistant") === "1";
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const mode = getPurchaseJournalFormMode(pathname);
  const isReadonly = mode === "view";
  const recordId = params.recordId ?? "";

  const recordQuery = useQuery({
    queryKey: PurchaseJournalQueryKeys.record(recordId),
    queryFn: () => fetchPurchaseJournalById(recordId),
    enabled: mode !== "add" && Boolean(recordId),
    retry: false,
  });
  const numberQuery = useQuery({
    queryKey: PurchaseJournalQueryKeys.transactionNumber(activeBranchId),
    queryFn: () => fetchPurchaseJournalTransactionNumber(activeBranchId),
    enabled: mode === "add",
    staleTime: 0,
  });

  const existingRecord = recordQuery.data;
  const isManualNumbering = numberQuery.data?.inputMode?.toUpperCase() === "MANUAL";
  const isTransactionNumberReadonly = mode !== "add" ? true : !isManualNumbering;

  const [values, setValues] = useState<PurchaseJournalFormValues>(() => createPurchaseJournalInitialValues());
  const [errors, setErrors] = useState<PurchaseJournalFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachments, setAttachments] = useState<TransactionAttachment[]>([]);
  const loadedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (mode === "add") {
      if (!numberQuery.data || loadedKeyRef.current === "add") return;
      loadedKeyRef.current = "add";
      // A PJ opened from the AI chat starts with the Vendor, invoice, RC and balanced entries it collected.
      const assistantPrefill = isAssistantRequest ? TakeAiAssistantPurchaseJournalPrefill() : null;
      setValues((current) =>
        applyPurchaseJournalAssistantPrefill({ ...current, transNo: numberQuery.data.transactionNumber ?? "" }, assistantPrefill),
      );
      return;
    }
    if (!existingRecord) return;
    const loadKey = `${existingRecord.id}:${existingRecord.updatedAt}`;
    if (loadedKeyRef.current === loadKey) return;
    loadedKeyRef.current = loadKey;
    setValues(createPurchaseJournalFormValues(existingRecord));
  }, [existingRecord, isAssistantRequest, mode, numberQuery.data]);

  const totals = useMemo(() => getPurchaseJournalTotals(values.accountingEntries), [values.accountingEntries]);

  const updateField: PurchaseJournalFieldUpdater = (field, value) => {
    setValues((current) => {
      const next = { ...current, [field]: value };
      if (field === "terms" || field === "invoiceDate") {
        next.dueDate = getPurchaseJournalDueDate(next.invoiceDate || next.journalDate, next.terms);
      }
      return next;
    });
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  function updateAccountingEntries(entries: PurchaseJournalAccountingEntry[]) {
    setValues((current) => ({ ...current, accountingEntries: entries }));
    setErrors((current) => (current.accountingEntries ? { ...current, accountingEntries: undefined } : current));
  }

  function selectSupplier(partyCode: string, partyName: string, address = "", tin = "") {
    setValues((current) => ({
      ...current,
      vceCode: partyCode,
      vceName: partyName,
      supplierAddress: address,
      supplierTin: tin,
      accountingEntries: current.accountingEntries.map((entry) =>
        entry.partyCode === current.vceCode ? { ...entry, partyCode, partyName } : entry,
      ),
    }));
    setErrors((current) => ({ ...current, vceCode: undefined }));
  }

  function selectResponsibilityCenter(centerId: string, centerName: string) {
    updateField("responsibilityCenterId", centerId);
    updateField("responsibilityCenter", centerName);
  }

  async function invalidateRecords(id?: string) {
    await queryClient.invalidateQueries({ queryKey: PurchaseJournalQueryKeys.records() });
    if (id) await queryClient.invalidateQueries({ queryKey: PurchaseJournalQueryKeys.record(id) });
  }

  /** Runs before the save confirmation opens (validation first, then confirmation). */
  function validateBeforeSave(isDraft: boolean) {
    const nextErrors = validatePurchaseJournalForm(values, { isDraft, requireTransNo: !isTransactionNumberReadonly });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) return true;
    toast.error(Object.values(nextErrors).find(Boolean) ?? "Check the highlighted fields.");
    return false;
  }

  async function handleSubmit(isDraft: boolean) {
    if (!validateBeforeSave(isDraft)) return undefined;

    setIsSubmitting(true);
    try {
      const record = existingRecord
        ? await updatePurchaseJournal(existingRecord.id, values, { saveAsDraft: isDraft })
        : await createPurchaseJournal(values, { saveAsDraft: isDraft, branchUnitId: activeBranchId });

      queryClient.setQueryData(PurchaseJournalQueryKeys.record(record.id), record);
      await invalidateRecords();
      toast.success(isDraft ? "Purchase journal saved as draft." : "Purchase journal saved.");
      router.push(`${PurchaseJournalHref}/view/${record.id}`);
      return record.id;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to save the purchase journal."));
      return undefined;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function changeStatus(status: PurchaseJournalStatus, message: string) {
    if (!existingRecord) return;
    setIsSubmitting(true);
    try {
      const record = await updatePurchaseJournalStatus(existingRecord.id, status);
      queryClient.setQueryData(PurchaseJournalQueryKeys.record(record.id), record);
      await invalidateRecords();
      toast.success(message);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to update the purchase journal status."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDiscardDraft() {
    if (!existingRecord) return;
    setIsSubmitting(true);
    try {
      await discardPurchaseJournalDraft(existingRecord.id);
      queryClient.removeQueries({ queryKey: PurchaseJournalQueryKeys.record(existingRecord.id) });
      await invalidateRecords();
      toast.success("Purchase journal draft discarded.");
      router.push(PurchaseJournalHref);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to discard the purchase journal draft."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    attachments,
    errors,
    existingRecord,
    isLoading: mode === "add" ? false : recordQuery.isLoading,
    isReadonly,
    isSubmitting,
    isTransactionNumberReadonly,
    mode,
    needsRecord: mode !== "add" && !recordQuery.isLoading,
    totals,
    values,
    changeStatus,
    handleDiscardDraft,
    handleSubmit,
    validateBeforeSave,
    selectResponsibilityCenter,
    selectSupplier,
    setAttachments,
    updateAccountingEntries,
    updateField,
  };
}

function getPurchaseJournalFormMode(pathname: string): PurchaseJournalFormMode {
  if (pathname.includes(`${PurchaseJournalHref}/edit/`)) return "edit";
  if (pathname.includes(`${PurchaseJournalHref}/view/`)) return "view";
  return "add";
}
