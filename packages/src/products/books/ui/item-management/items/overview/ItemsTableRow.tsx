import type { ItemsTableRowProps } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ItemRecordActions } from "@gr8books/frontend/products/books/ui/item-management/items/overview/ItemRecordActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

export function ItemsTableRow({ item, onStatusChange }: ItemsTableRowProps) {
  return (
    <tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
      <td className="px-4 py-4 font-semibold">{item.code}</td>
      <td className="px-4 py-4">{item.skuCode || "Not set"}</td>
      <td className="px-4 py-4">
        <div className="font-medium">{item.name}</div>
        <div className="text-xs text-darknavy/55">{item.description}</div>
      </td>
      <td className="px-4 py-4">{item.primaryCategory || item.category}</td>
      <td className="px-4 py-4">{item.uom}</td>
      <td className="px-4 py-4">{formatCurrency(item.costPrice)}</td>
      <td className="px-4 py-4">{formatCurrency(item.sellingPrice)}</td>
      <td className="px-4 py-4 text-center">
        <ModuleStatusBadge status={item.status} />
      </td>
      <td className="px-4 py-4 text-center">
        <ItemRecordActions item={item} onStatusChange={onStatusChange} />
      </td>
    </tr>
  );
}
