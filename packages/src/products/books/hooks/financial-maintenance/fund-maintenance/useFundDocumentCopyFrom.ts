"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchFundBalance, fetchFundOptions, FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { fetchPcfRfCountSheetList } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetApi";
import {
  buildFundReturnCopyRecord, buildFundSettlementReceiptCopyRecords, FundReturnCopySource, FundSettlementCopySource,
} from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundDocumentCopyFromData";

/** Load only the selected source, scoped to the active company and branch. */
export function useFundDocumentCopyFrom() {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const [source, setSource] = useState<string | null>(null);
  const funds = useQuery({
    queryKey: [...FundMaintenanceQueryKeys.all, "return-candidates", companyId, branchUnitId],
    enabled: companyId !== null && source === FundReturnCopySource,
    queryFn: async () => {
      const options = await fetchFundOptions({ statuses: ["ACTIVE", "SUSPENDED", "FOR_CLOSURE"], branchUnitId });
      return Promise.all(options.map(async (fund) => buildFundReturnCopyRecord(fund, await fetchFundBalance(fund.id))));
    },
  });
  const settlements = useQuery({
    queryKey: [...FundMaintenanceQueryKeys.all, "settlement-candidates", companyId, branchUnitId],
    enabled: companyId !== null && source === FundSettlementCopySource,
    queryFn: async () => {
      const options = await fetchFundOptions({ statuses: ["ACTIVE", "SUSPENDED", "FOR_CLOSURE"], branchUnitId });
      const records = [];
      let page = 1;
      let totalPages = 1;
      do {
        const result = await fetchPcfRfCountSheetList({ status: "APPROVED", page, limit: 100, ...(branchUnitId ? { branchUnitId } : {}) });
        records.push(...result.records);
        totalPages = result.pagination.totalPages;
        page++;
      } while (page <= totalPages);
      return records.flatMap((sheet) => {
        const fund = options.find((option) => option.id === sheet.fundId);
        return fund && (sheet.countResult === "SHORTAGE" || sheet.countResult === "OVERAGE") ? [{ sheet, fund }] : [];
      });
    },
  });
  return {
    records: [...(funds.data ?? []), ...(settlements.data ?? []).flatMap(({ sheet, fund }) => buildFundSettlementReceiptCopyRecords(sheet, fund))],
    settlements: settlements.data ?? [],
    isLoading: funds.isFetching || settlements.isFetching,
    async open(next: string) {
      if (next !== FundReturnCopySource && next !== FundSettlementCopySource) return;
      setSource(next);
      const result = await (next === FundReturnCopySource ? funds.refetch() : settlements.refetch());
      if (result.error) toast.error(getApiErrorMessage(result.error, "Could not load fund documents."));
    },
  };
}
