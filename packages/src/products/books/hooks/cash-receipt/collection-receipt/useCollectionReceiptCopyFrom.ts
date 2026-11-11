"use client";

import { useEffect, useState } from "react";
import type { CollectionReceiptCopyFromRecord } from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import { fetchCollectionReceiptCopyFromCandidates } from "@gr8books/frontend/products/books/services/cash-receipt/collection-receipt/CollectionReceiptApi";

export function useCollectionReceiptCopyFrom(branchUnitId?: number | null, salesInvoiceNo?: string, salesInvoiceId?: string) {
  const [records, setRecords] = useState<CollectionReceiptCopyFromRecord[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadBillingSources() {
      const results = await Promise.allSettled([
        fetchCollectionReceiptCopyFromCandidates("billing", branchUnitId),
        fetchCollectionReceiptCopyFromCandidates("billing-invoice", branchUnitId),
        fetchCollectionReceiptCopyFromCandidates("billing-statement", branchUnitId),
        fetchCollectionReceiptCopyFromCandidates("sales-invoice", branchUnitId),
        ...(salesInvoiceId || salesInvoiceNo
          ? [fetchCollectionReceiptCopyFromCandidates("sales-invoice", branchUnitId, salesInvoiceId ? { sourceId: salesInvoiceId } : { search: salesInvoiceNo })]
          : []),
      ]);
      if (!isMounted) return;

      const candidates = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
      const byId = new Map<string, CollectionReceiptCopyFromRecord>();
      candidates.forEach((record) => byId.set(record.id, record));
      setRecords([...byId.values()]);
    }

    void loadBillingSources();
    return () => {
      isMounted = false;
    };
  }, [branchUnitId, salesInvoiceId, salesInvoiceNo]);

  return records;
}
