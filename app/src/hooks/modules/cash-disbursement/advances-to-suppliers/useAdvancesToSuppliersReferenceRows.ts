import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { PurchaseOrderHref } from "@/app/src/constants/modules/purchasing/purchase-order/PurchaseOrderConstants";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { AdvancesToSuppliersQueryKeys } from "@/app/src/services/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersQueryKeys";
import { fetchReferencedPurchaseOrder } from "@/app/src/services/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersReferenceApi";
import { formatDate } from "@/app/src/utils/date.util";
import type { ModuleReferenceRow } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";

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
