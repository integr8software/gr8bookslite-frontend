"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchPcfRfCustodianOptions } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import { savePcfRfFund } from "@gr8books/frontend/products/books/services/financial-maintenance/pcf-rf-fund/PcfRfFundApi";
import type { PcfRfFund, PcfRfFundDraft, PcfRfFundDrawerMode } from "@gr8books/frontend/products/books/types/financial-maintenance/pcf-rf-fund/PcfRfFundTypes";
import { validatePcfRfFundForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/pcf-rf-fund/PcfRfFundValidation";
import { formatMoneyNumberDisplayValue } from "@gr8books/frontend/shared/utils/money.util";

function createDraft(record?: PcfRfFund): PcfRfFundDraft {
  return {
    fundType: record?.fundType ?? "PETTY_CASH",
    fundCode: record?.fundCode ?? "",
    fundName: record?.fundName ?? "",
    custodianPartyId: record?.custodianPartyId ?? "",
    custodianName: record?.custodianName ?? "",
    authorizedAmountText: record ? formatMoneyNumberDisplayValue(record.authorizedAmount) : "",
    location: record?.location ?? "",
    remarks: record?.remarks ?? "",
    isActive: record?.isActive ?? true,
  };
}

export function usePcfRfFundDrawer({ mode, record, onSaved }: { mode: PcfRfFundDrawerMode; record?: PcfRfFund; onSaved: () => void }) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const [draft, setDraft] = useState<PcfRfFundDraft>(() => createDraft(record));
  const [isSaving, setIsSaving] = useState(false);
  const isReadonly = mode === "view";

  const custodianOptionsQuery = useQuery({
    queryKey: PcfRfCountSheetQueryKeys.custodianOptions(activeCompanyId),
    queryFn: fetchPcfRfCustodianOptions,
    enabled: activeCompanyId !== null && !isReadonly,
  });
  const custodianOptions = (() => {
    const options = custodianOptionsQuery.data ?? [];
    return draft.custodianPartyId && !options.some((option) => option.value === draft.custodianPartyId)
      ? [{ value: draft.custodianPartyId, name: draft.custodianName || "Selected custodian", label: "" }, ...options]
      : options;
  })();

  function setField<K extends keyof PcfRfFundDraft>(field: K, value: PcfRfFundDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function setCustodian(partyId: string) {
    const option = custodianOptions.find((item) => item.value === partyId);
    setDraft((current) => ({ ...current, custodianPartyId: partyId, custodianName: option?.name ?? "" }));
  }

  async function save() {
    if (isReadonly || isSaving) return;
    const validation = validatePcfRfFundForm(draft);
    if (!validation.success) {
      toast.error(validation.error);
      return;
    }
    setIsSaving(true);
    try {
      const saved = await savePcfRfFund(validation.data, record?.id);
      toast.success(record ? `${saved.fundCode} updated.` : `${saved.fundCode} saved.`);
      onSaved();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save the PCF/RF fund.");
    } finally {
      setIsSaving(false);
    }
  }

  return {
    draft,
    isReadonly,
    isEdit: mode === "edit",
    isSaving,
    custodianOptions,
    isCustodianOptionsLoading: custodianOptionsQuery.isLoading,
    setField,
    setCustodian,
    save,
  };
}
