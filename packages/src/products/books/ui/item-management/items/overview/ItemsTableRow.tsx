import type { ItemsTableRowProps, ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ItemRecordActions } from "@gr8books/frontend/products/books/ui/item-management/items/overview/ItemRecordActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function ItemsTableRow({ row, onStatusChange }: ItemsTableRowProps) {
  const item = row.original;

  return (
    <tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={`px-3 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
          <ItemCellContent columnId={cell.column.id} item={item} onStatusChange={onStatusChange} />
        </td>
      ))}
    </tr>
  );
}

function ItemCellContent({ columnId, item, onStatusChange }: { columnId: string; item: ItemRecord; onStatusChange: (item: ItemRecord) => void }) {
  switch (columnId) {
    case "code":
      return <span className="block truncate font-semibold" title={item.code}>{item.code}</span>;
    case "skuCode":
      return <span className="block truncate" title={item.skuCode || "Not set"}>{item.skuCode || "Not set"}</span>;
    case "name":
      return <span className="block truncate font-medium" title={item.name}>{item.name}</span>;
    case "category":
      return <span className="block truncate" title={item.primaryCategory || item.category}>{item.primaryCategory || item.category}</span>;
    case "uom":
      return <span className="block truncate" title={item.uom}>{item.uom}</span>;
    case "costPrice":
      return <span className="block truncate" title={formatCurrency(item.costPrice)}>{formatCurrency(item.costPrice)}</span>;
    case "sellingPrice":
      return <span className="block truncate" title={formatCurrency(item.sellingPrice)}>{formatCurrency(item.sellingPrice)}</span>;
    case "status":
      return <ModuleStatusBadge status={item.status} />;
    case "createdBy":
      return <span className="block truncate" title={item.createdBy}>{item.createdBy || "—"}</span>;
    case "createdAt":
      return formatDateTime(item.createdAt, { emptyValue: "—", locale: "en-US" });
    case "updatedBy":
      return <span className="block truncate" title={item.updatedBy}>{item.updatedBy || "—"}</span>;
    case "updatedAt":
      return formatDateTime(item.updatedAt, { emptyValue: "—", locale: "en-US" });
    case "actions":
      return <ItemRecordActions item={item} onStatusChange={onStatusChange} />;
    default:
      return null;
  }
}
