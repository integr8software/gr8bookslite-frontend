"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { TakeAiAssistantTransactionPrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import type { AiAssistantTransactionPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

/** Purpose and amount already cleaned by the hook. `amount` is a 2-decimal string, set only when positive. */
export type CashProcessPrefillValues = { purpose?: string; amount?: string };

export type ApplyCashProcessModulePrefill<T> = (values: T, prefill: AiAssistantTransactionPrefill, cleaned: CashProcessPrefillValues) => T;

/** Applies the fields every cash process shares (remarks, party name). The module's own fields come from `applyModulePrefill`. */
function applyCashProcessPrefill<T extends { remarks: string }>(
  values: T,
  prefill: AiAssistantTransactionPrefill,
  applyModulePrefill?: ApplyCashProcessModulePrefill<T>,
): T {
  const purpose = prefill.purpose?.trim() || undefined;
  const amount = prefill.amount && Number.isFinite(prefill.amount) && prefill.amount > 0 ? prefill.amount.toFixed(2) : undefined;
  const next = { ...values, ...(purpose ? { remarks: purpose } : {}),
    ...(prefill.partyName && !prefill.sourceReferenceNo && "partyName" in values ? { partyName: prefill.partyName } : {}) };
  return applyModulePrefill ? applyModulePrefill(next, prefill, { purpose, amount }) : next;
}

export function useCashProcessAssistantPrefill<T extends { remarks: string }>(
  moduleCode: string,
  isAddMode: boolean,
  setValues: (updater: (current: T) => T) => void,
  applyModulePrefill?: ApplyCashProcessModulePrefill<T>,
) {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("assistantRequest");
  useEffect(() => {
    if (!isAddMode || searchParams.get("assistant") !== "1") return;
    const prefill = TakeAiAssistantTransactionPrefill(moduleCode);
    if (prefill) setValues((current) => applyCashProcessPrefill(current, prefill, applyModulePrefill));
  }, [applyModulePrefill, isAddMode, moduleCode, requestId, searchParams, setValues]);
}
