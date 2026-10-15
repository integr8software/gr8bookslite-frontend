import Link from "next/link";
import { Edit3, Trash2 } from "lucide-react";
import { PurchaseOrderHref } from "@/app/src/products/accounting/constants/purchasing/purchase-order/PurchaseOrderConstants";
import {
  formatPurchaseOrderAmount,
  formatPurchaseOrderDate,
  getPurchaseOrderTotals,
} from "@/app/src/products/accounting/data/purchasing/purchase-order/PurchaseOrderData";
import type { PurchaseOrderRecord } from "@/app/src/products/accounting/types/purchasing/purchase-order/PurchaseOrderTypes";
import { ModuleActionMenu } from "@/app/src/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleStatusBadge } from "@/app/src/shared/ui/modules/feedback/ModuleStatusBadge";

type PurchaseOrderRecordActionsProps = {
  order: PurchaseOrderRecord;
  onDeleteOrder: (order: PurchaseOrderRecord) => void;
};

export function PurchaseOrderRecordActions({ order, onDeleteOrder }: PurchaseOrderRecordActionsProps) {
  const totals = getPurchaseOrderTotals(order);
  const status = order.status === "Posted" ? "Approved" : order.status;

  return (
    <tr className="module-table-row border-b border-darknavy/8 text-xs last:border-b-0">
      <td className="px-2 py-2 font-semibold">
        <Link className="hover:underline" href={`${PurchaseOrderHref}/view/${order.id}`}>
          {order.transNo}
        </Link>
      </td>
      <td className="px-2 py-2 whitespace-nowrap">{formatPurchaseOrderDate(order.documentDate)}</td>
      <td className="px-2 py-2">{order.prNo || "—"}</td>
      <td className="px-2 py-2">{order.items.find((item) => item.responsibilityCenter)?.responsibilityCenter || "—"}</td>
      <td className="px-2 py-2">
        <div className="font-medium">{order.vceName || "—"}</div>
        <div className="text-[10px] text-darknavy/55">{order.vceCode}</div>
      </td>
      <td className="px-2 py-2">{order.purchaseType || "—"}</td>
      <td className="px-2 py-2 whitespace-nowrap">{order.deliveryDate ? formatPurchaseOrderDate(order.deliveryDate) : "—"}</td>
      <td className="px-2 py-2 font-medium">{formatPurchaseOrderAmount(totals.grossAmount)}</td>
      <td className="px-2 py-2">
        <ModuleStatusBadge status={status} />
      </td>
      <td className="px-2 py-2">
        <div className="flex items-center justify-center gap-1.5">
          <Link
            className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 font-semibold text-skyblue hover:bg-skyblue/5"
            href={`${PurchaseOrderHref}/view/${order.id}`}
          >
            View
          </Link>
          <ModuleActionMenu
            label={`More actions for purchase order ${order.transNo}`}
            items={[
              { type: "link", label: "Edit order", href: `${PurchaseOrderHref}/edit/${order.id}`, icon: Edit3 },
              { type: "button", label: "Delete order", icon: Trash2, tone: "danger", onSelect: () => onDeleteOrder(order) },
            ]}
          />
        </div>
      </td>
    </tr>
  );
}
