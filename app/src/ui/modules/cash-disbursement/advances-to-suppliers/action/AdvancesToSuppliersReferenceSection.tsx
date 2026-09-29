"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { PurchaseOrderHref } from "@/app/src/constants/modules/purchasing/purchase-order/PurchaseOrderConstants";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { fetchReferencedPurchaseOrder } from "@/app/src/services/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersReferenceApi";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";
import { formatDate } from "@/app/src/utils/date.util";

export function AdvancesToSuppliersReferenceSection({ poReference }: { poReference: string }) {
  const router = useRouter();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const reference = poReference.trim();
  const purchaseOrderQuery = useQuery({
    queryKey: ["advances-to-suppliers", "purchase-order-reference", companyId, reference],
    queryFn: () => fetchReferencedPurchaseOrder(reference),
    enabled: companyId !== null && Boolean(reference),
  });
  const purchaseOrder = purchaseOrderQuery.data;
  const referenceNo = reference.slice(reference.indexOf(":") + 1).trim();
  const rows = reference ? [{
    moduleRefNo: purchaseOrder?.transNo ?? referenceNo,
    otherRefNo: purchaseOrder?.prNo ?? undefined,
    sourceModule: "Purchase Order",
    referenceDate: purchaseOrder?.poDate ? formatDate(purchaseOrder.poDate) : undefined,
    onView: purchaseOrder ? () => router.push(`${PurchaseOrderHref}/view/${purchaseOrder.id}`) : undefined,
  }] : [];

  return <ModuleReferenceTable collapsible rows={rows} number={3} matchDataEntrySizing />;
}
