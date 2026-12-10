"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { toPettyCashVoucherCopyRecord } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherCopyFromData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  fetchPettyCashVoucherCopyDocument,
  fetchPettyCashVoucherCopyDocuments,
} from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherCopyFromService";
import type { PettyCashVoucherActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherQueryKeys";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function usePettyCashVoucherCopyFrom(page: PettyCashVoucherActionPageState) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const [isApplying, setIsApplying] = useState(false);
  const query = useQuery({
    queryKey: PettyCashVoucherQueryKeys.incomingCopyFrom(companyId, branchUnitId),
    queryFn: () => fetchPettyCashVoucherCopyDocuments(branchUnitId),
    enabled: false,
  });
  const records = useMemo(() => {
    const appliedIds = new Set(page.values.items.map((item) => item.copyFromReference).filter(Boolean));
    return (query.data ?? []).map((document) => ({
      ...toPettyCashVoucherCopyRecord(document),
      disabled: appliedIds.has(`${document.source}:${document.id}`),
      disabledReason: "Already added to this voucher",
    }));
  }, [page.values.items, query.data]);

  async function apply(recordIds: string[]) {
    if (isApplying || page.mode !== "add" || recordIds.length === 0) return;
    const selected = (query.data ?? []).filter((document) => recordIds.includes(`${document.source}:${document.id}`));
    const appliedIds = new Set(page.values.items.map((item) => item.copyFromReference).filter(Boolean));
    if (selected.length !== recordIds.length || selected.some((document) => appliedIds.has(`${document.source}:${document.id}`))) {
      toast.error("Please select available source records.");
      return;
    }
    const expectedParty = (page.values.partyName || selected[0].partyName).trim().toLowerCase();
    if (selected.some((document) => document.partyName.trim().toLowerCase() !== expectedParty)) {
      toast.error("Selected records must belong to the same party as this voucher.");
      return;
    }
    const hasExistingVoucherContent = Boolean(
      page.values.partyCode ||
      page.values.partyName ||
      page.values.items.some((item) => item.disbursementType || item.supplierName || Number(item.amount) > 0),
    );
    const expectedCurrency = hasExistingVoucherContent ? page.values.currency : selected[0].currency || page.values.currency;
    if (
      selected.some((document) => document.currency && document.currency !== expectedCurrency) ||
      (hasExistingVoucherContent && page.values.currency && expectedCurrency !== page.values.currency)
    ) {
      toast.error("Selected records must use the voucher currency.");
      return;
    }
    setIsApplying(true);
    try {
      const documents = await Promise.all(selected.map((document) => fetchPettyCashVoucherCopyDocument(document, branchUnitId)));
      page.applyCopyDocuments(documents);
      toast.success(`${documents.length} source ${documents.length === 1 ? "record" : "records"} copied.`);
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not load the selected source records. Please try again."));
    } finally {
      setIsApplying(false);
    }
  }

  return { apply, isApplying, isLoading: query.isFetching, records, refresh: () => query.refetch() };
}
