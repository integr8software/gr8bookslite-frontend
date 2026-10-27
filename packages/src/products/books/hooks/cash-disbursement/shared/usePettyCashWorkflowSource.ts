"use client";
import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchPettyCashReplenishmentById, fetchPettyCashReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentApi";

export function getPettyCashReplenishmentReference(referenceText: string) {
  return referenceText.split(/[;,]/).map((reference) => reference.trim()).find((reference) => /^PCR:/i.test(reference))?.slice(4).trim() ?? "";
}

export function usePettyCashWorkflowSource(referenceText: string, sourcePcrId = "") {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const pcrNo = getPettyCashReplenishmentReference(referenceText);

  return useQuery({
    queryKey: PettyCashReplenishmentQueryKeys.pettyCashSource(activeCompanyId, activeBranchId, sourcePcrId, pcrNo),
    enabled: Boolean(activeCompanyId !== null && (sourcePcrId || pcrNo)),
    queryFn: async () => {
      let record;
      if (sourcePcrId) {
        record = await fetchPettyCashReplenishmentById(sourcePcrId);
      } else {
        const response = await fetchPettyCashReplenishmentList({ branchUnitId: activeBranchId ?? undefined, search: pcrNo, limit: 100 });
        const match = response.data.find((candidate) => candidate.transactionNo.trim().toLowerCase() === pcrNo.toLowerCase());
        record = match ? await fetchPettyCashReplenishmentById(match.id) : undefined;
      }
      if (!record) return null;
      const sourcePcv = record.entries?.find((entry) => entry.pettyCashVoucherId || entry.pettyCashNo);
      return {
        pcr: { id: record.id, no: record.transactionNo },
        pcv: sourcePcv ? { id: sourcePcv.pettyCashVoucherId, no: sourcePcv.pettyCashNo } : undefined,
      };
    },
  });
}
