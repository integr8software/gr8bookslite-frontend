"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { toRequestForPaymentCopyRecord } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentCopyFromData";
import {
  buildLinkedPurchaseRequestCopyRecords,
  resolveLinkedPurchaseRequestSelection,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestCopyFromData";
import { usePurchaseRequestStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequest";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import {
  fetchRequestForPaymentCopyFromCandidates,
  RequestForPaymentQueryKeys,
} from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import type { RequestForPaymentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

export function useRequestForPaymentCopyFrom(page: RequestForPaymentActionPageState) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const [isApplying, setIsApplying] = useState(false);
  const purchaseOrders = usePurchaseOrderStore();
  const purchaseRequests = usePurchaseRequestStore();
  const query = useQuery({
    queryKey: [...RequestForPaymentQueryKeys.all, "copy-from", companyId, branchUnitId],
    queryFn: () => fetchRequestForPaymentCopyFromCandidates(branchUnitId),
    enabled: false,
  });
  const documentRecords = useMemo(() => {
    const copiedIds = new Set(page.values.items.filter((item) => item.sourceModule && item.sourceRecordId)
      .map((item) => `${item.sourceModule}:${item.sourceRecordId}`));
    return (query.data ?? []).map((document) => ({
      ...toRequestForPaymentCopyRecord(document),
      disabled: copiedIds.has(`${document.sourceModule}:${document.id}`) || !document.details.some((detail) => detail.amount > 0),
      disabledReason: "Already copied or has no payable lines",
    }));
  }, [page.values.items, query.data]);

  // A Purchase Request copies its approved Purchase Orders; lines keep the Purchase Order as their source.
  const purchaseRequestRecords = useMemo(
    () =>
      query.data
        ? buildLinkedPurchaseRequestCopyRecords({
            branchUnitId,
            currentPartyName: page.values.partyName,
            getOrderRecordId: (order) => `PO:${order.id}`,
            orderRecords: documentRecords,
            orders: purchaseOrders.orders,
            requests: purchaseRequests.requests,
          })
        : [],
    [branchUnitId, documentRecords, page.values.partyName, purchaseOrders.orders, purchaseRequests.requests, query.data],
  );
  const records = useMemo(() => [...purchaseRequestRecords, ...documentRecords], [documentRecords, purchaseRequestRecords]);

  async function apply(selectedRecordIds: string[]) {
    const recordIds = resolveLinkedPurchaseRequestSelection(purchaseRequestRecords, selectedRecordIds);
    if (isApplying || page.mode !== "add" || recordIds.length === 0) return;
    const selected = (query.data ?? []).filter((document) => recordIds.includes(`${document.sourceModule}:${document.id}`));
    const existing = new Set(page.values.items.filter((item) => item.sourceModule && item.sourceRecordId)
      .map((item) => `${item.sourceModule}:${item.sourceRecordId}`));
    if (selected.length !== recordIds.length || selected.some((document) => existing.has(`${document.sourceModule}:${document.id}`))) {
      toast.error("Please select available source documents.");
      return;
    }
    const partyCode = (page.values.partyCode || selected[0].partyCode).trim().toLowerCase();
    const currency = page.values.partyCode || page.values.items.some((item) => Number(item.amount) > 0)
      ? page.values.currency
      : selected[0].currency;
    if (selected.some((document) => document.partyCode.trim().toLowerCase() !== partyCode || document.currency !== currency)) {
      toast.error("Selected documents must have the same payee and currency as this request.");
      return;
    }
    setIsApplying(true);
    try {
      page.applyCopyDocuments(selected);
      toast.success(`${selected.length} source ${selected.length === 1 ? "document" : "documents"} copied.`);
    } finally {
      setIsApplying(false);
    }
  }

  // Copy the PO or APV that a tracker or the AI assistant opened this page with, once per hand-off.
  const appliedHandoffRef = useRef("");
  const handoffKey = page.sourceHandoff
    ? [page.sourceHandoff.sourceModule, page.sourceHandoff.sourceRecordId, page.sourceHandoff.requestId ?? ""].join(":")
    : "";
  const isHandoffReady = page.sourceHandoff !== null && page.isSourceHandoffReady && companyId !== null;
  useEffect(() => {
    const handoff = page.sourceHandoff;
    if (!handoff || !isHandoffReady || appliedHandoffRef.current === handoffKey) return;
    appliedHandoffRef.current = handoffKey;
    const label = handoff.sourceModule === "PO" ? "Purchase Order" : "AP Voucher";
    void query.refetch().then(({ data, isError }) => {
      // A newer hand-off replaced this one while it was loading.
      if (appliedHandoffRef.current !== handoffKey) return;
      const document = data?.find((candidate) => candidate.sourceModule === handoff.sourceModule && candidate.id === handoff.sourceRecordId);
      if (isError || !data) {
        toast.error(`Unable to load the ${label}. Use Copy From to try again.`);
        return;
      }
      if (!document?.details.some((detail) => detail.amount > 0)) {
        toast.error(`This ${label} is not available to copy. It must be posted in this branch and have a payable amount.`);
        return;
      }
      page.applySourceHandoff(document);
      toast.success(`${document.sourceNo} copied to this Request for Payment.`);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- applied once per hand-off
  }, [isHandoffReady, handoffKey]);

  function refresh() {
    purchaseRequests.refreshRecords();
    void purchaseOrders.refreshOrders().catch(() => undefined);
    return query.refetch();
  }

  return {
    apply,
    isApplying,
    isLoading: query.isFetching || purchaseOrders.isFetching || purchaseRequests.isLoading || purchaseRequests.isRefreshing,
    records,
    refresh,
  };
}
