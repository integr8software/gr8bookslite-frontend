import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { AdvancesToSuppliersQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersQueryKeys";
import { fetchReferencedPurchaseOrder } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersReferenceApi";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export function useAdvancesToSuppliersReferenceRows(poReference: string): ModuleReferenceRow[] {
  const router = useRouter();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const reference = poReference.trim();

  const purchaseOrderQuery = useQuery({
    queryKey: AdvancesToSuppliersQueryKeys.purchaseOrderReference(companyId, reference),
    queryFn: () => fetchReferencedPurchaseOrder(reference),
    enabled: companyId !== null && Boolean(reference),
  });

  const purchaseOrder = purchaseOrderQuery.data;
  const referenceNo = reference.slice(reference.indexOf(":") + 1).trim();

  return useMemo<ModuleReferenceRow[]>(() => {
    if (!reference) return [];
    return [
      {
        moduleRefNo: purchaseOrder?.transNo ?? referenceNo,
        otherRefNo: purchaseOrder?.prNo ?? undefined,
        sourceModule: "Purchase Order",
        referenceDate: purchaseOrder?.poDate ? formatDate(purchaseOrder.poDate) : undefined,
        onView: purchaseOrder ? () => router.push(`${PurchaseOrderHref}/view/${purchaseOrder.id}`) : undefined,
      },
    ];
  }, [purchaseOrder, reference, referenceNo, router]);
}
