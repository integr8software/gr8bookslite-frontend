"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import { fetchCashAdvanceDisbursementTypeOptions } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import type { CashAdvanceTypeDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";

export function useCashAdvanceTypeAdvanceAccount({ draft, setDraft, isReadonly }: {
  draft: CashAdvanceTypeDraft;
  setDraft: Dispatch<SetStateAction<CashAdvanceTypeDraft>>;
  isReadonly: boolean;
}) {
  const accounts = useQuery({ queryKey: CashAdvanceQueryKeys.disbursementTypeOptions(), queryFn: fetchCashAdvanceDisbursementTypeOptions });
  const canCreate = useDisbursementTypeStore((state) => state.permissions.canCreate);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const canAdd = !isReadonly && canCreate;
  const options = (accounts.data ?? []).map((account) => ({
    value: account.disbursementTypeId, name: account.disbursementTypeName, label: account.accountCode,
  }));
  if (draft.advanceDisbursementTypeId && !options.some((option) => option.value === draft.advanceDisbursementTypeId)) {
    options.unshift({ value: draft.advanceDisbursementTypeId,
      name: draft.advanceDisbursementTypeName ?? draft.advanceAccountTitle ?? "Selected Advance Disbursement Type", label: draft.advanceAccountCode ?? "" });
  }

  function selectAccount(value: string | string[]) {
    if (isReadonly) return;
    const id = String(value || "");
    const account = accounts.data?.find((item) => item.disbursementTypeId === id);
    // Preserve the saved snapshot if the existing selection is unavailable in the lookup.
    if (id && !account) return;
    setDraft((current) => ({ ...current, advanceDisbursementTypeId: id || null,
      advanceDisbursementTypeName: account?.disbursementTypeName ?? null,
      advanceAccountCode: account?.accountCode ?? null, advanceAccountTitle: account?.accountTitle ?? null }));
  }

  async function handleSaved(record: DisbursementType) {
    setIsDialogOpen(false);
    try {
      const result = await accounts.refetch();
      if (result.isError) throw result.error;
      const account = result.data?.find((item) => item.disbursementTypeId === record.id);
      if (!account) {
        toast.error("Disbursement Type saved, but it is not available as an active Advance Disbursement Type.");
        return;
      }
      setDraft((current) => ({ ...current, advanceDisbursementTypeId: account.disbursementTypeId,
        advanceDisbursementTypeName: account.disbursementTypeName,
        advanceAccountCode: account.accountCode, advanceAccountTitle: account.accountTitle }));
    } catch {
      toast.error("Disbursement Type saved, but Advance Disbursement Types could not be refreshed. Please retry loading Advance Disbursement Types.");
    }
  }

  return {
    options,
    canAdd,
    isDialogOpen: canAdd && isDialogOpen,
    openDialog: () => { if (canAdd) setIsDialogOpen(true); },
    closeDialog: () => setIsDialogOpen(false),
    handleSaved,
    selectAccount,
    isError: accounts.isError,
    retry: () => { void accounts.refetch(); },
  };
}
