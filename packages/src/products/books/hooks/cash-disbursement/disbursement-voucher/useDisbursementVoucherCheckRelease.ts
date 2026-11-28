"use client";

import { toManilaDateTimeInputValue } from "@gr8books/frontend/shared/utils/date.util";
import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import {
  DisbursementVoucherCheckReleaseQueryKeys,
  fetchDisbursementVoucherChecks,
  setDisbursementVoucherCheckRelease,
} from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseApi";
import {
  createDisbursementVoucherCheckStatusPayload,
  getDisbursementVoucherCheckSuccessMessage,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { PaymentAndCheckReleaseQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/payment-and-check-release/PaymentAndCheckReleaseApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import {
  validateDisbursementVoucherCheckRelease,
  type DisbursementVoucherCheckReleaseFormValues,
} from "@gr8books/frontend/products/books/validations/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import type { DisbursementVoucherCheckReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

/** Release and clearing keep the time (decision 2026-11-28): the dialog edits a Manila date-time, defaulting to now. */
const nowInManila = () => toManilaDateTimeInputValue(new Date().toISOString());

/** Check release status for a saved Disbursement Voucher (view mode only). */
export function useDisbursementVoucherCheckRelease(dvId: string | undefined, defaultReleasedTo: string) {
  const queryClient = useQueryClient();
  const checksQuery = useQuery({
    queryKey: DisbursementVoucherCheckReleaseQueryKeys.checks(dvId ?? ""),
    queryFn: () => fetchDisbursementVoucherChecks(dvId!),
    enabled: Boolean(dvId),
    retry: false,
  });
  const [form, setForm] = useState<DisbursementVoucherCheckReleaseFormValues | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const open = useCallback(
    (check: DisbursementVoucherCheckReleaseDto, action: DisbursementVoucherCheckReleaseFormValues["action"]) => {
      setForm({
        checkNo: check.checkNo,
        action,
        releasedAt: check.releasedAt ? toManilaDateTimeInputValue(check.releasedAt) : nowInManila(),
        releasedTo: check.releasedTo ?? defaultReleasedTo,
        recordedReleasedAt: check.releasedAt ? toManilaDateTimeInputValue(check.releasedAt) : null,
        clearedAt: check.clearedAt ? toManilaDateTimeInputValue(check.clearedAt) : nowInManila(),
        remarks: check.remarks ?? "",
        correctionReason: "",
      });
    },
    [defaultReleasedTo],
  );

  const submit = useCallback(async () => {
    if (!form || !dvId || isSaving) return;
    const error = validateDisbursementVoucherCheckRelease(form);
    if (error) {
      toast.error(error);
      return;
    }
    setIsSaving(true);
    try {
      const result = await setDisbursementVoucherCheckRelease(dvId, createDisbursementVoucherCheckStatusPayload(form));
      queryClient.setQueryData(DisbursementVoucherCheckReleaseQueryKeys.checks(dvId), result);
      // Count sheets pull unreleased checks, Cash Advances wait for released checks, and the DV audit trail records the change.
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: PaymentAndCheckReleaseQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() });
      toast.success(getDisbursementVoucherCheckSuccessMessage(form.action, form.checkNo));
      setForm(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update the check release.");
    } finally {
      setIsSaving(false);
    }
  }, [dvId, form, isSaving, queryClient]);

  return {
    checks: checksQuery.data?.checks ?? [],
    canRelease: checksQuery.data?.canRelease ?? false,
    isLoading: checksQuery.isLoading,
    error: checksQuery.error ? (checksQuery.error instanceof Error ? checksQuery.error.message : "Could not load checks.") : null,
    form,
    isSaving,
    open,
    close: () => setForm(null),
    update: <K extends keyof DisbursementVoucherCheckReleaseFormValues>(field: K, value: DisbursementVoucherCheckReleaseFormValues[K]) =>
      setForm((current) => (current ? { ...current, [field]: value } : current)),
    submit,
  };
}
