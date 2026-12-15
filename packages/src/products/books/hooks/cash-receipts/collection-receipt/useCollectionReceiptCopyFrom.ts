"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CollectionReceiptCopyFromRecord } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import { fetchCollectionReceiptCopyFromCandidates } from "@gr8books/frontend/products/books/services/cash-receipts/collection-receipt/CollectionReceiptApi";
import { compareNumberedSalesFlowSources } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";

const sourceCodes = {
  Billing: "billing",
  "Billing Invoice": "billing-invoice",
  "Billing Statement": "billing-statement",
  "Statement of Account": "billing-statement",
  "Sales Invoice": "sales-invoice",
  "Service Invoice": "service-invoice",
} as const;

type SourceCode = (typeof sourceCodes)[keyof typeof sourceCodes];

export function useCollectionReceiptCopyFrom(branchUnitId?: number | null) {
  const [recordsBySource, setRecordsBySource] = useState<Partial<Record<SourceCode, CollectionReceiptCopyFromRecord[]>>>({});
  const [loadingSource, setLoadingSource] = useState<SourceCode | null>(null);
  const branchRef = useRef(branchUnitId);

  useEffect(() => {
    branchRef.current = branchUnitId;
    setRecordsBySource({});
    setLoadingSource(null);
  }, [branchUnitId]);
  const loadSource = useCallback(async (source: string, filters: { search?: string; sourceId?: string } = {}) => {
    const sourceCode = sourceCodes[source as keyof typeof sourceCodes];
    if (!sourceCode) return;

    const requestedBranchId = branchUnitId;
    setLoadingSource(sourceCode);
    try {
      const records = await fetchCollectionReceiptCopyFromCandidates(sourceCode, requestedBranchId, filters);
      if (branchRef.current === requestedBranchId) {
        setRecordsBySource((current) => {
          const merged = [...new Map([...(current[sourceCode] ?? []), ...records].map((record) => [record.id, record])).values()];
          // SI FIFO order: invoice date, then SI number (natural), oldest first. Same rule as the backend.
          return { ...current, [sourceCode]: sourceCode === "sales-invoice" ? merged.sort(compareNumberedSalesFlowSources) : merged };
        });
      }
    } finally {
      setLoadingSource((current) => current === sourceCode ? null : current);
    }
  }, [branchUnitId]);

  const records = useMemo(() => Object.values(recordsBySource).flat(), [recordsBySource]);
  return { records, loadSource, loadingSource };
}
