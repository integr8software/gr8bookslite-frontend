"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchSalesInvoiceReceiptBalance } from "@gr8books/frontend/products/books/services/sales/sales-invoice/SalesInvoiceApi";
import { SalesInvoiceQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-invoice/SalesInvoiceQueryKeys";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export const SalesInvoiceReceiptSource = "sales-invoice";
export const SalesInvoiceReceiptCopyLabel = "Sales Invoice";
const CollectibleStatuses = new Set(["Approved", "Posted"]);

/** Prefills an Official, Acknowledgement or Provisional Receipt with the unpaid balance of a Sales Invoice (SQ > SO > DR > SI > OR/AR/PR). */
export function useSalesInvoiceReceiptCopy(sourceId: string | null, enabled: boolean) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const query = useQuery({
    queryKey: SalesInvoiceQueryKeys.receiptBalance(companyId, sourceId ?? "missing"),
    queryFn: () => fetchSalesInvoiceReceiptBalance(sourceId ?? ""),
    enabled: enabled && Boolean(sourceId),
    retry: false,
  });
  const balance = query.data;
  const isUnposted = Boolean(balance && !CollectibleStatuses.has(balance.status));
  const isFullyCollected = Boolean(balance && !isUnposted && balance.remainingAmount <= 0);
  const invoice = balance && !isUnposted && !isFullyCollected ? balance : null;
  const copyRecord: AppCopyFromRecord & {
    customerName?: string; partyCode?: string; grossReceipt?: string; accountCode?: string;
    accountTitle?: string; collectionType?: string; exchangeRate?: string;
  } | null = invoice ? {
    id: `sales-invoice-${invoice.id}`,
    source: SalesInvoiceReceiptCopyLabel,
    sourceNo: invoice.transactionNo,
    documentDate: invoice.invoiceDate,
    amount: invoice.remainingAmount.toFixed(2),
    grossReceipt: invoice.remainingAmount.toFixed(4),
    partyName: invoice.partyName,
    customerName: invoice.partyName,
    partyCode: invoice.partyCode,
    currency: invoice.currency,
    exchangeRate: String(invoice.exchangeRate),
    accountCode: invoice.accountCode || undefined,
    accountTitle: invoice.accountTitle || undefined,
    collectionType: invoice.accountTitle || undefined,
    remarks: invoice.remarks,
  } : null;
  return { copyRecord, isError: query.isError, isFetched: query.isFetched, isUnposted, isFullyCollected };
}

export function getSalesInvoiceReceiptCopyError(source: { isUnposted: boolean; isFullyCollected: boolean }) {
  if (source.isUnposted) return "Post the Sales Invoice before preparing a receipt.";
  if (source.isFullyCollected) return "This Sales Invoice is fully collected.";
  return "Could not load the Sales Invoice.";
}
