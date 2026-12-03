"use client";

import { toManilaDateTimeInputValue } from "@gr8books/frontend/shared/utils/date.util";
import { useCallback, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import {
  createCashVoucherCashStatusPayload,
  getCashVoucherCashSuccessMessage,
  type CashVoucherCashAction,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherCashReleaseData";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { CashAndCheckReleaseQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-and-check-release/CashAndCheckReleaseApi";
import {
  CashVoucherCashReleaseQueryKeys,
  fetchCashVoucherCashRelease,
  setCashVoucherCashRelease,
} from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherCashReleaseApi";
import { CashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherQueryKeys";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentService";
import { FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import {
  validateDisbursementVoucherCheckRelease,
  type DisbursementVoucherCheckReleaseFormValues,
} from "@gr8books/frontend/products/books/validations/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import type { CashVoucherCashReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Release keeps the time (decision 2026-11-28): the dialog edits a Manila date-time, defaulting to now. */
const nowInManila = () => toManilaDateTimeInputValue(new Date().toISOString());

/**
 * Cash Release of a saved Cash Voucher (view mode only, decision 2026-12-02). It reuses the check release form;
 * the check number stays empty. A posted CV moves its Cash Advance, fund and Request for Payment only once released.
 */
export function useCashVoucherCashRelease(cvId: string | undefined, enabled: boolean) {
  const queryClient = useQueryClient();
  const releaseQuery = useQuery({
    queryKey: CashVoucherCashReleaseQueryKeys.cashRelease(cvId ?? ""),
    queryFn: () => fetchCashVoucherCashRelease(cvId!),
    enabled: Boolean(cvId) && enabled,
    retry: false,
  });
  const [form, setForm] = useState<DisbursementVoucherCheckReleaseFormValues | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  // CV -> JV release prompt: the CV saved just now (the page may not hold it yet) and the caller waiting.
  const journalReleaseRef = useRef<{ cvId: string; resolve: (released: boolean) => void } | null>(null);
  const [formVoucherNo, setFormVoucherNo] = useState("");

  const open = useCallback((release: CashVoucherCashReleaseDto, action: CashVoucherCashAction) => {
    setFormVoucherNo(release.cvNo);
    setForm({
      checkNo: "",
      action,
      releasedAt: release.releasedAt ? toManilaDateTimeInputValue(release.releasedAt) : nowInManila(),
      releasedTo: release.releasedTo ?? release.payee,
      recordedReleasedAt: release.releasedAt ? toManilaDateTimeInputValue(release.releasedAt) : null,
      clearedAt: "",
      remarks: release.remarks ?? "",
      correctionReason: "",
    });
  }, []);

  const submit = useCallback(async () => {
    const queue = journalReleaseRef.current;
    const targetCvId = queue?.cvId ?? cvId;
    if (!form || !targetCvId || isSaving) return;
    const error = validateDisbursementVoucherCheckRelease(form);
    if (error) {
      toast.error(error);
      return;
    }
    setIsSaving(true);
    try {
      const result = await setCashVoucherCashRelease(targetCvId, createCashVoucherCashStatusPayload(form));
      queryClient.setQueryData(CashVoucherCashReleaseQueryKeys.cashRelease(targetCvId), result);
      // Cash Advances, funds and Requests for Payment wait for the release, and the CV audit trail records the change.
      void queryClient.invalidateQueries({ queryKey: CashVoucherQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAndCheckReleaseQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() });
      toast.success(getCashVoucherCashSuccessMessage(form.action, result.cvNo));
      setForm(null);
      if (queue) {
        journalReleaseRef.current = null;
        queue.resolve(true);
      }
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not update the cash release."));
    } finally {
      setIsSaving(false);
    }
  }, [cvId, form, isSaving, queryClient]);

  const close = useCallback(() => {
    setForm(null);
    const queue = journalReleaseRef.current;
    journalReleaseRef.current = null;
    queue?.resolve(false);
  }, []);

  /**
   * CV -> JV: asks to release the cash of a posted CV before liquidating it.
   * Resolves true when the cash is released, false when the user cannot release it or cancels.
   */
  const releaseForJournal = useCallback(
    async (targetCvId: string) => {
      let data;
      try {
        data = await queryClient.fetchQuery({
          queryKey: CashVoucherCashReleaseQueryKeys.cashRelease(targetCvId),
          queryFn: () => fetchCashVoucherCashRelease(targetCvId),
          staleTime: 0,
        });
      } catch {
        return false;
      }
      if (data.releaseStatus === "RELEASED") return true;
      if (!data.canRelease) return false;
      journalReleaseRef.current?.resolve(false);
      return new Promise<boolean>((resolve) => {
        journalReleaseRef.current = { cvId: targetCvId, resolve };
        open(data, "release");
      });
    },
    [open, queryClient],
  );

  return {
    release: releaseQuery.data ?? null,
    canRelease: releaseQuery.data?.canRelease ?? false,
    isLoading: releaseQuery.isLoading,
    form,
    formVoucherNo,
    isSaving,
    open,
    close,
    update: <K extends keyof DisbursementVoucherCheckReleaseFormValues>(field: K, value: DisbursementVoucherCheckReleaseFormValues[K]) =>
      setForm((current) => (current ? { ...current, [field]: value } : current)),
    submit,
    releaseForJournal,
  };
}
