import Link from "next/link";
import { Edit3 } from "lucide-react";
import { PurchaseJournalHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import {
  formatPurchaseJournalAmount,
  getPurchaseJournalAmount,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalData";
import type { PurchaseJournalRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

type PurchaseJournalTableRowProps = {
  record: PurchaseJournalRecord;
};

export function PurchaseJournalTableRow({ record }: PurchaseJournalTableRowProps) {
  const canEdit = record.status === "Draft" || record.status === "For Approval" || record.status === "Disapproved";

  return (
    <tr className="module-table-row border-b border-darknavy/8 text-xs last:border-b-0">
      <td className="px-2 py-2 font-semibold">
        <Link className="hover:underline" href={`${PurchaseJournalHref}/view/${record.id}`}>
          {record.transNo}
        </Link>
      </td>
      <td className="px-2 py-2 whitespace-nowrap">{formatTransactionDisplayDate(record.journalDate)}</td>
      <td className="px-2 py-2">
        <div className="font-medium">{record.vceName || "—"}</div>
        <div className="text-[10px] text-darknavy/55">{record.vceCode}</div>
      </td>
      <td className="px-2 py-2">{record.invoiceNo || "—"}</td>
      <td className="px-2 py-2">{record.referenceNo || "—"}</td>
      <td className="px-2 py-2 whitespace-nowrap">{formatTransactionDisplayDate(record.dueDate) || "—"}</td>
      <td className="px-2 py-2 font-medium">{formatPurchaseJournalAmount(getPurchaseJournalAmount(record))}</td>
      <td className="px-2 py-2">
        <ModuleStatusBadge status={record.status} />
      </td>
      <td className="px-2 py-2">
        <div className="flex items-center justify-center gap-1.5">
          <Link
            className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-xs font-semibold text-skyblue hover:bg-skyblue/5"
            href={`${PurchaseJournalHref}/view/${record.id}`}
          >
            View
          </Link>
          {canEdit ? (
            <ModuleActionMenu
              label={`More actions for purchase journal ${record.transNo}`}
              items={[{ type: "link", label: "Edit", href: `${PurchaseJournalHref}/edit/${record.id}`, icon: Edit3 }]}
            />
          ) : null}
        </div>
      </td>
    </tr>
  );
}
