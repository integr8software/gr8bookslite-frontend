"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchSalesInvoiceNumberRegister } from "@gr8books/frontend/products/books/services/sales/sales-invoice/SalesInvoiceApi";
import { SalesInvoiceQueryKeys } from "@gr8books/frontend/products/books/services/sales/sales-invoice/SalesInvoiceQueryKeys";

// Issued and voided SI numbers for the active branch, with gaps in the configured series.
export function useSalesInvoiceNumberRegister(enabled: boolean) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  return useQuery({
    queryKey: SalesInvoiceQueryKeys.numberRegister(activeCompanyId, activeBranchId),
    queryFn: () => fetchSalesInvoiceNumberRegister(activeBranchId as number),
    enabled: enabled && activeCompanyId !== null && activeBranchId !== null,
  });
}
