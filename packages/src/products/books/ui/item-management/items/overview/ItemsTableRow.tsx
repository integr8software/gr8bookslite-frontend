import Link from "next/link";
import { createItemHref } from "@gr8books/frontend/products/books/data/item-management/items/ItemHrefData";
import type { ItemsTableRowProps, ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ItemRecordActions } from "@gr8books/frontend/products/books/ui/item-management/items/overview/ItemRecordActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function ItemsTableRow({ isBasicView, row, onStatusChange }: ItemsTableRowProps) {
  const item = row.original;

  return (
    <tr className="module-table-row border-b border-darknavy/8 text-xs last:border-b-0">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={`px-2 py-2 align-middle text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
          <ItemCellContent columnId={cell.column.id} isBasicView={isBasicView} item={item} onStatusChange={onStatusChange} />
        </td>
      ))}
    </tr>
  );
}

function ItemCellContent({
  columnId,
  isBasicView,
  item,
  onStatusChange,
}: {
  columnId: string;
  isBasicView: boolean;
  item: ItemRecord;
  onStatusChange: (item: ItemRecord) => void;
}) {
  switch (columnId) {
    case "code":
      return (
        <Link className="block truncate font-semibold hover:underline" href={createItemHref(`/view/${item.id}`, isBasicView)} title={item.code}>
          {item.code}
        </Link>
      );
    case "skuCode":
      return (
        <span className="block truncate" title={item.skuCode || "Not set"}>
          {item.skuCode || "Not set"}
        </span>
      );
    case "name":
      return (
        <span className="block truncate font-medium" title={item.name}>
          {item.name}
        </span>
      );
    case "category":
      return (
        <span className="block truncate" title={item.category || "—"}>
          {item.category || "—"}
        </span>
      );
    case "uom":
      return (
        <span className="block truncate" title={item.uom}>
          {item.uom}
        </span>
      );
    case "costPrice":
      return (
        <span className="block truncate" title={formatCurrency(item.costPrice)}>
          {formatCurrency(item.costPrice)}
        </span>
      );
    case "wholesalePrice":
      return (
        <span className="block truncate" title={formatCurrency(item.wholesalePrice ?? 0)}>
          {formatCurrency(item.wholesalePrice ?? 0)}
        </span>
      );
    case "wholesaleQuantity":
      return (
        <span className="block truncate tabular-nums" title={String(item.wholesaleQuantity ?? 1)}>
          {item.wholesaleQuantity ?? 1}
        </span>
      );
    case "promoPrice":
      return (
        <span className="block truncate" title={formatCurrency(item.promoPrice ?? 0)}>
          {formatCurrency(item.promoPrice ?? 0)}
        </span>
      );
    case "discount":
      return (
        <span className="block truncate tabular-nums" title={`${item.discount ?? 0}%`}>
          {item.discount ?? 0}%
        </span>
      );
    case "status":
      return <ModuleStatusBadge status={item.status} />;
    case "createdBy":
      return (
        <span className="block truncate" title={item.createdBy}>
          {item.createdBy || "—"}
        </span>
      );
    case "createdAt":
      return formatDateTime(item.createdAt, { emptyValue: "—", locale: "en-US" });
    case "updatedBy":
      return (
        <span className="block truncate" title={item.updatedBy}>
          {item.updatedBy || "—"}
        </span>
      );
    case "updatedAt":
      return formatDateTime(item.updatedAt, { emptyValue: "—", locale: "en-US" });
    case "actions":
      return <ItemRecordActions isBasicView={isBasicView} item={item} onStatusChange={onStatusChange} />;
    default:
      return null;
  }
}
