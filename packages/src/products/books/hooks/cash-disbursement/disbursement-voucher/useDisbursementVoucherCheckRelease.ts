"use client";

import { toManilaDateTimeInputValue } from "@gr8books/frontend/shared/utils/date.util";
import { useCallback, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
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
import { CashAndCheckReleaseQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-and-check-release/CashAndCheckReleaseApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import {
  validateDisbursementVoucherCheckRelease,
  type DisbursementVoucherCheckReleaseFormValues,
} from "@gr8books/frontend/products/books/validations/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import type { DisbursementVoucherCheckReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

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
  // DV → JV release queue: the DV saved just now (the page may not hold it yet), its unreleased checks, and the caller waiting.
  const journalReleaseRef = useRef<{ dvId: string; checks: DisbursementVoucherCheckReleaseDto[]; resolve: (released: boolean) => void } | null>(null);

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
    const queue = journalReleaseRef.current;
    const targetDvId = queue?.dvId ?? dvId;
    if (!form || !targetDvId || isSaving) return;
    const error = validateDisbursementVoucherCheckRelease(form);
    if (error) {
      toast.error(error);
      return;
    }
    setIsSaving(true);
    try {
      const result = await setDisbursementVoucherCheckRelease(targetDvId, createDisbursementVoucherCheckStatusPayload(form));
      queryClient.setQueryData(DisbursementVoucherCheckReleaseQueryKeys.checks(targetDvId), result);
      // Count sheets pull unreleased checks, Cash Advances wait for released checks, and the DV audit trail records the change.
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAndCheckReleaseQueryKeys.all });
      // Fund balances hold a released funding or replenishment check until it is cleared.
      void queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() });
      toast.success(getDisbursementVoucherCheckSuccessMessage(form.action, form.checkNo));
      setForm(null);
      if (queue) {
        const [next, ...rest] = queue.checks;
        if (next) {
          queue.checks = rest;
          open(next, "release");
        } else {
          journalReleaseRef.current = null;
          queue.resolve(true);
        }
      }
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not update the check release."));
    } finally {
      setIsSaving(false);
    }
  }, [dvId, form, isSaving, open, queryClient]);

  const close = useCallback(() => {
    setForm(null);
    const queue = journalReleaseRef.current;
    journalReleaseRef.current = null;
    queue?.resolve(false);
  }, []);

  /**
   * DV → JV: asks to release each unreleased check of a posted DV, one dialog per check.
   * Resolves true when every check is released, false when the user cannot release checks or cancels.
   */
  const releaseAllForJournal = useCallback(
    async (targetDvId: string) => {
      let data;
      try {
        data = await queryClient.fetchQuery({
          queryKey: DisbursementVoucherCheckReleaseQueryKeys.checks(targetDvId),
          queryFn: () => fetchDisbursementVoucherChecks(targetDvId),
          staleTime: 0,
        });
      } catch {
        return false;
      }
      if (!data.canRelease) return false;
      const [first, ...rest] = data.checks.filter((check) => check.releaseStatus === "UNRELEASED");
      if (!first) return true;
      journalReleaseRef.current?.resolve(false);
      return new Promise<boolean>((resolve) => {
        journalReleaseRef.current = { dvId: targetDvId, checks: rest, resolve };
        open(first, "release");
      });
    },
    [open, queryClient],
  );

  return {
    checks: checksQuery.data?.checks ?? [],
    canRelease: checksQuery.data?.canRelease ?? false,
    isLoading: checksQuery.isLoading,
    error: checksQuery.error ? (checksQuery.error instanceof Error ? checksQuery.error.message : "Could not load checks.") : null,
    form,
    isSaving,
    open,
    close,
    update: <K extends keyof DisbursementVoucherCheckReleaseFormValues>(field: K, value: DisbursementVoucherCheckReleaseFormValues[K]) =>
      setForm((current) => (current ? { ...current, [field]: value } : current)),
    submit,
    releaseAllForJournal,
  };
}
