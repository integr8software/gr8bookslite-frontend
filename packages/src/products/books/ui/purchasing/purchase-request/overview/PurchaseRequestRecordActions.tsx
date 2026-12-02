import Link from "next/link";
import { Edit3, FileText } from "lucide-react";
import { PurchaseRequestHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import {
  formatPurchaseRequestCurrency,
  formatPurchaseRequestDate,
  getPurchaseRequestTotal,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";

type PurchaseRequestRecordActionsProps = {
  canEdit?: boolean;
  request: PurchaseRequestRecord;
};

export function PurchaseRequestRecordActions({ canEdit = true, request }: PurchaseRequestRecordActionsProps) {
  return (
    <tr className="module-table-row border-b border-darknavy/8 text-xs last:border-b-0">
      <td className="px-2 py-2 font-semibold">
        <Link className="hover:underline" href={`${PurchaseRequestHref}/view/${request.id}`}>
          {request.transNo}
        </Link>
      </td>
      <td className="px-2 py-2 whitespace-nowrap">{formatPurchaseRequestDate(request.prDate)}</td>
      <td className="px-2 py-2">{request.requestorName || "—"}</td>
      <td className="px-2 py-2">{request.responsibilityCenter || request.forDepartment || "—"}</td>
      <td className="px-2 py-2">
        <div className="font-medium">{request.vceName || "—"}</div>
        <div className="text-[10px] text-darknavy/55">{request.vceCode}</div>
      </td>
      <td className="px-2 py-2">{request.purchaseType || "—"}</td>
      <td className="px-2 py-2">—</td>
      <td className="px-2 py-2 font-medium">{formatPurchaseRequestCurrency(getPurchaseRequestTotal(request))}</td>
      <td className="px-2 py-2">
        <ModuleStatusBadge
          status={request.status}
        />
      </td>
      <td className="px-2 py-2">
        <div className="flex items-center justify-center gap-1.5">
          <Link
            className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-xs font-semibold text-skyblue hover:bg-skyblue/5"
            href={`${PurchaseRequestHref}/view/${request.id}`}
          >
            View
          </Link>
          <ModuleActionMenu
            label={`More actions for purchase request ${request.transNo}`}
            items={[
              ...(canEdit ? [{ type: "link" as const, label: "Edit", href: `${PurchaseRequestHref}/edit/${request.id}`, icon: Edit3 }] : []),
              { type: "link", label: "Preview request", href: `${PurchaseRequestHref}/view/${request.id}?preview=1`, icon: FileText },
            ]}
          />
        </div>
      </td>
    </tr>
  );
}
