"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FundReturnCopySource } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundDocumentCopyFromData";
import type { useFundDocumentCopyFrom } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundDocumentCopyFrom";

/**
 * `?sourceFundId=` on an OR/AR/CR Add page (opened from the AI Assistant): loads the Fund Return candidates
 * and copies that fund's return once, the same as choosing Copy From → Fund Return.
 */
export function useFundReturnDeepLink(
  isAddMode: boolean,
  fundCopyFrom: ReturnType<typeof useFundDocumentCopyFrom>,
  applyCopyFrom: (recordIds: string[]) => void,
) {
  const searchParams = useSearchParams();
  const fundId = isAddMode ? searchParams.get("sourceFundId") ?? "" : "";
  const openedRef = useRef("");
  const appliedRef = useRef("");
  const [loadedFundId, setLoadedFundId] = useState("");

  useEffect(() => {
    if (!fundId || openedRef.current === fundId) return;
    openedRef.current = fundId;
    void fundCopyFrom.open(FundReturnCopySource).then(() => setLoadedFundId(fundId));
  }, [fundId, fundCopyFrom]);

  useEffect(() => {
    if (!fundId || loadedFundId !== fundId || appliedRef.current === fundId) return;
    appliedRef.current = fundId;
    const record = fundCopyFrom.records.find((candidate) => candidate.id === `fund-return:${fundId}`);
    if (!record) toast.error("This fund has no return available.");
    else if (record.disabled) toast.error(record.disabledReason ?? "This fund has no return available.");
    else applyCopyFrom([record.id]);
  }, [fundId, loadedFundId, fundCopyFrom.records, applyCopyFrom]);
}
