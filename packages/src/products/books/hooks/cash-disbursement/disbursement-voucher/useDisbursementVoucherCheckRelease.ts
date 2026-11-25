"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import {
  DisbursementVoucherCheckReleaseQueryKeys,
  fetchDisbursementVoucherChecks,
  setDisbursementVoucherCheckRelease,
} from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import {
  validateDisbursementVoucherCheckRelease,
  type DisbursementVoucherCheckReleaseFormValues,
} from "@gr8books/frontend/products/books/validations/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import type { DisbursementVoucherCheckReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

const todayInManila = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());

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
        releasedAt: check.releasedAt ?? todayInManila(),
        releasedTo: check.releasedTo ?? defaultReleasedTo,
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
      const result = await setDisbursementVoucherCheckRelease(dvId, {
        checkNo: form.checkNo,
        status: form.action === "undo" ? "UNRELEASED" : "RELEASED",
        ...(form.action === "undo" ? {} : { releasedAt: form.releasedAt, releasedTo: form.releasedTo.trim() }),
        remarks: form.remarks.trim() || undefined,
        ...(form.action === "release" ? {} : { correctionReason: form.correctionReason.trim() }),
      });
      queryClient.setQueryData(DisbursementVoucherCheckReleaseQueryKeys.checks(dvId), result);
      // Count sheets pull unreleased checks; the DV audit trail records the release.
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() });
      toast.success(form.action === "release" ? `Check ${form.checkNo} released.` : `Check ${form.checkNo} release corrected.`);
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
