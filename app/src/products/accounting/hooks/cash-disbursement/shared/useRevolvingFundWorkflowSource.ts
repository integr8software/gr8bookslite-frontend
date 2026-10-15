"use client";
import { RevolvingFundReplenishmentQueryKeys } from "@/app/src/products/accounting/services/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { fetchRevolvingFundReplenishmentById, fetchRevolvingFundReplenishmentList } from "@/app/src/products/accounting/services/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentApi";

export function getRevolvingFundReplenishmentReference(referenceText: string) {
  return referenceText.split(/[;,]/).map((reference) => reference.trim()).find((reference) => /^RFR:/i.test(reference))?.slice(4).trim() ?? "";
}

export function useRevolvingFundWorkflowSource(referenceText: string, sourceRfrId = "") {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const rfrNo = getRevolvingFundReplenishmentReference(referenceText);

  return useQuery({
    queryKey: RevolvingFundReplenishmentQueryKeys.revolvingFundSource(activeCompanyId, activeBranchId, sourceRfrId, rfrNo),
    enabled: activeCompanyId !== null && Boolean(sourceRfrId || rfrNo),
    queryFn: async () => {
      let record;
      if (sourceRfrId) {
        record = await fetchRevolvingFundReplenishmentById(sourceRfrId);
      } else {
        const response = await fetchRevolvingFundReplenishmentList({ branchUnitId: activeBranchId ?? undefined, search: rfrNo, limit: 100 });
        const match = response.data.find((candidate) => candidate.transactionNo.trim().toLowerCase() === rfrNo.toLowerCase());
        record = match ? await fetchRevolvingFundReplenishmentById(match.id) : undefined;
      }
      if (!record) return null;
      const sourceRf = record.entries?.find((entry) => entry.revolvingFundId || entry.revolvingFundNo);
      return {
        rfr: { id: record.id, no: record.transactionNo },
        rf: sourceRf ? { id: sourceRf.revolvingFundId, no: sourceRf.revolvingFundNo } : undefined,
      };
    },
  });
}
