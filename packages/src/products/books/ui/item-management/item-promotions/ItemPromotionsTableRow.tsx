import type { Row } from "@tanstack/react-table";
import { ItemPromotionsHref } from "@gr8books/frontend/products/books/constants/item-management/item-promotions/ItemPromotionsConstants";
import type { ItemPromotionListRecord } from "@gr8books/frontend/products/books/types/item-management/item-promotions/ItemPromotionsTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function ItemPromotionsTableRow({
  row,
  onStatusChange,
}: {
  row: Row<ItemPromotionListRecord>;
  onStatusChange: (record: ItemPromotionListRecord) => void;
}) {
  return (
    <tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={`px-3 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
          <ItemPromotionCellContent columnId={cell.column.id} record={row.original} onStatusChange={onStatusChange} />
        </td>
      ))}
    </tr>
  );
}

function ItemPromotionCellContent({
  columnId,
  record,
  onStatusChange,
}: {
  columnId: string;
  record: ItemPromotionListRecord;
  onStatusChange: (record: ItemPromotionListRecord) => void;
}) {
  switch (columnId) {
    case "code":
      return <span className="block truncate font-semibold" title={record.code}>{record.code}</span>;
    case "name":
      return <span className="block truncate font-semibold" title={record.name}>{record.name}</span>;
    case "type":
      return <span className="block truncate" title={record.type}>{record.type}</span>;
    case "item":
      return <span className="block truncate text-darknavy/70" title={record.item}>{record.item}</span>;
    case "valueLabel":
      return <span className="block truncate font-semibold" title={record.valueLabel}>{record.valueLabel}</span>;
    case "discountMaintenanceRule":
      return <span className="block truncate text-darknavy/70" title={record.discountMaintenanceRule}>{record.discountMaintenanceRule}</span>;
    case "validity":
      return <span className="block truncate text-darknavy/70" title={record.validity}>{record.validity}</span>;
    case "status":
      return <ModuleStatusBadge status={record.status} />;
    case "createdBy":
      return <span className="block truncate" title={record.createdBy}>{record.createdBy || "—"}</span>;
    case "createdAt":
      return formatDateTime(record.createdAt, { emptyValue: "—", locale: "en-US" });
    case "updatedBy":
      return <span className="block truncate" title={record.updatedBy}>{record.updatedBy || "—"}</span>;
    case "updatedAt":
      return formatDateTime(record.updatedAt, { emptyValue: "—", locale: "en-US" });
    case "actions":
      return (
        <ModuleTableActions className="justify-center">
          <ModuleTableActionLink variant="view" href={`${ItemPromotionsHref}/view/${record.id}`} label={`View ${record.name}`} />
          <ModuleTableActionLink variant="edit" href={`${ItemPromotionsHref}/edit/${record.id}`} label={`Edit ${record.name}`} />
          <ModuleTableActionButton
            variant={record.status === "Active" ? "inactive" : "active"}
            label={record.status === "Active" ? `Set ${record.name} inactive` : `Set ${record.name} active`}
            onClick={() => onStatusChange(record)}
          />
        </ModuleTableActions>
      );
    default:
      return null;
  }
}
