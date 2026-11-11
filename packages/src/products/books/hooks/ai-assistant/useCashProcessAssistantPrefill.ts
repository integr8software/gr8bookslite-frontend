"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { TakeAiAssistantTransactionPrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import { applyCashProcessPrefill } from "@gr8books/frontend/products/books/data/ai-assistant/CashProcessPrefillData";

export function useCashProcessAssistantPrefill<T extends { remarks: string }>(
  moduleCode: string,
  isAddMode: boolean,
  setValues: (updater: (current: T) => T) => void,
) {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("assistantRequest");
  useEffect(() => {
    if (!isAddMode || searchParams.get("assistant") !== "1") return;
    const prefill = TakeAiAssistantTransactionPrefill(moduleCode);
    if (prefill) setValues((current) => applyCashProcessPrefill(moduleCode, current, prefill));
  }, [isAddMode, moduleCode, requestId, searchParams, setValues]);
}
