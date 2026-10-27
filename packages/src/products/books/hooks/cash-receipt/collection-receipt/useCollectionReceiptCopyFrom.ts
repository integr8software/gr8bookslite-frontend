"use client";

import { useEffect, useState } from "react";
import type { CollectionReceiptCopyFromRecord } from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import { fetchCollectionReceiptCopyFromCandidates } from "@gr8books/frontend/products/books/services/cash-receipt/collection-receipt/CollectionReceiptApi";

export function useCollectionReceiptCopyFrom(branchUnitId?: number | null) {
  const [records, setRecords] = useState<CollectionReceiptCopyFromRecord[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadBillingSources() {
      const results = await Promise.allSettled([
        fetchCollectionReceiptCopyFromCandidates("billing", branchUnitId),
        fetchCollectionReceiptCopyFromCandidates("billing-invoice", branchUnitId),
        fetchCollectionReceiptCopyFromCandidates("billing-statement", branchUnitId),
        fetchCollectionReceiptCopyFromCandidates("sales-invoice", branchUnitId),
      ]);
      if (!isMounted) return;

      setRecords(results.flatMap((result) => result.status === "fulfilled" ? result.value : []));
    }

    void loadBillingSources();
    return () => {
      isMounted = false;
    };
  }, [branchUnitId]);

  return records;
}
