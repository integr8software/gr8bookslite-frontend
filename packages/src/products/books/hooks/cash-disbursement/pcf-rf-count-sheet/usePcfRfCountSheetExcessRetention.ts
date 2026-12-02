"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useFundMaintenancePermissions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundMaintenancePermissions";
import { retainPcfRfCountSheetExcess } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import { FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { PcfRfCountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { validatePcfRfExcessRetention } from "@gr8books/frontend/products/books/validations/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/**
 * Authorized funding adjustment on an approved overage sheet (decision 2026-12-02): keeps recognized excess in the fund
 * instead of returning it. Only Fund Maintenance updaters see it; the backend enforces the permission and the limit.
 */
export function usePcfRfCountSheetExcessRetention(record: PcfRfCountSheetRecord | null | undefined) {
  const queryClient = useQueryClient();
  const isOverage = record?.status === "APPROVED" && record.countResult === "OVERAGE";
  const { canUpdate } = useFundMaintenancePermissions(isOverage);
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [remarks, setRemarks] = useState("");
  // Already kept plus the excess still pending: the most the sheet's retention total can be.
  const maxAmount = record ? Math.round((record.retainedAmount + record.remainingExcessAmount) * 100) / 100 : 0;
  const mutation = useMutation({
    mutationFn: (value: number) => retainPcfRfCountSheetExcess(record!.id, value, remarks),
    onSuccess: async (saved) => {
      toast.success(saved.retainedAmount > 0 ? "Excess kept in the fund." : "Excess retention reversed.");
      setIsOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all }),
      ]);
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not update the excess retention.")),
  });
  return {
    canRetain: Boolean(isOverage && canUpdate && maxAmount > 0),
    isOpen,
    amount,
    remarks,
    maxAmount,
    isPending: mutation.isPending,
    setAmount,
    setRemarks,
    open() {
      setAmount((record?.retainedAmount ?? 0).toFixed(2));
      setRemarks(record?.retentionRemarks ?? "");
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
    submit() {
      const result = validatePcfRfExcessRetention(amount, maxAmount);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      mutation.mutate(result.amount);
    },
  };
}
