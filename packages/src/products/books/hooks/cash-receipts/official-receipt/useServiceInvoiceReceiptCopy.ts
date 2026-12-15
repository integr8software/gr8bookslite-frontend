"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getSharedResponsibilityCenter } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceResponsibilityCenterData";
import { fetchServiceInvoice } from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceApi";
import { ServiceInvoiceQueryKeys } from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceQueryKeys";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export function useServiceInvoiceReceiptCopy(sourceId: string | null, enabled: boolean) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const query = useQuery({
    queryKey: ServiceInvoiceQueryKeys.detail(companyId, branchUnitId, sourceId ?? "missing"),
    queryFn: () => fetchServiceInvoice(sourceId ?? "", { branchUnitId }),
    enabled: enabled && Boolean(sourceId) && branchUnitId != null,
    retry: false,
  });
  const invoice = query.data?.status === "Posted" ? query.data : null;
  const copyRecord: AppCopyFromRecord & {
    customerName?: string; partyCode?: string; grossReceipt?: string; accountCode?: string;
    accountTitle?: string; collectionType?: string; exchangeRate?: string; responsibilityCenter?: string;
  } | null = invoice ? {
    id: `service-invoice-${invoice.id}`,
    source: "Service Invoice",
    sourceNo: invoice.transactionNo,
    documentDate: invoice.documentDate,
    amount: invoice.amount.toFixed(2),
    grossReceipt: invoice.amount.toFixed(4),
    partyName: invoice.customerName,
    customerName: invoice.customerName,
    partyCode: invoice.customerCode,
    currency: invoice.formValues?.currency,
    exchangeRate: invoice.formValues?.exchangeRate,
    accountCode: invoice.receivableAccountCode || undefined,
    accountTitle: invoice.receivableAccountTitle || undefined,
    collectionType: invoice.receivableAccountTitle || undefined,
    responsibilityCenter: getSharedResponsibilityCenter(invoice.formValues?.lineEntries),
    remarks: invoice.formValues?.remarks ?? "",
  } : null;
  return { copyRecord, isError: query.isError, isFetched: query.isFetched, isUnposted: query.isSuccess && !invoice };
}
