"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CollectionReceiptCopyFromRecord } from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import { fetchCollectionReceiptCopyFromCandidates } from "@gr8books/frontend/products/books/services/cash-receipt/collection-receipt/CollectionReceiptApi";

const sourceCodes = {
  Billing: "billing",
  "Billing invoice": "billing-invoice",
  "Billing statement": "billing-statement",
  "Statement of account": "billing-statement",
  "Sales Invoice": "sales-invoice",
  "Sales invoice": "sales-invoice",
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
        setRecordsBySource((current) => ({
          ...current,
          [sourceCode]: [...new Map([...(current[sourceCode] ?? []), ...records].map((record) => [record.id, record])).values()],
        }));
      }
    } finally {
      setLoadingSource((current) => current === sourceCode ? null : current);
    }
  }, [branchUnitId]);

  const records = useMemo(() => Object.values(recordsBySource).flat(), [recordsBySource]);
  return { records, loadSource, loadingSource };
}
