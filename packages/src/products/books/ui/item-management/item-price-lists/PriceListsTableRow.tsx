import type { Row } from "@tanstack/react-table";
import type { PriceListRecord } from "@gr8books/frontend/products/books/types/item-management/item-price-lists/PriceListsTypes";
import {
  ModuleTableActionButton,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

type PriceListsTableRowProps = {
  row: Row<PriceListRecord>;
  onEdit: (record: PriceListRecord) => void;
  onToggleStatus: (record: PriceListRecord) => void;
  onView: (record: PriceListRecord) => void;
};

export function PriceListsTableRow({
  row,
  onEdit,
  onToggleStatus,
  onView,
}: PriceListsTableRowProps) {
  return (
    <tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
      {row.getVisibleCells().map((cell) => (
      <td key={cell.id} className={`px-3 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
        <PriceListCellContent columnId={cell.column.id} record={row.original} onEdit={onEdit} onToggleStatus={onToggleStatus} onView={onView} />
      </td>
      ))}
    </tr>
  );
}

function PriceListCellContent({ columnId, record, onEdit, onToggleStatus, onView }: {
  columnId: string;
  record: PriceListRecord;
  onEdit: (record: PriceListRecord) => void;
  onToggleStatus: (record: PriceListRecord) => void;
  onView: (record: PriceListRecord) => void;
}) {
  switch (columnId) {
    case "code": return <span className="block truncate font-semibold" title={record.code}>{record.code}</span>;
    case "name": return <span className="block truncate font-semibold" title={record.name}>{record.name}</span>;
    case "customerGroup": return <span className="block truncate text-darknavy/70" title={record.customerGroup}>{record.customerGroup}</span>;
    case "currencyCode": return <span className="font-semibold">{record.currencyCode}</span>;
    case "status": return <ModuleStatusBadge status={record.status} />;
    case "createdBy": return record.createdBy || "—";
    case "createdAt": return formatDateTime(record.createdAt, { emptyValue: "—", locale: "en-US" });
    case "updatedBy": return record.updatedBy || "—";
    case "updatedAt": return formatDateTime(record.updatedAt, { emptyValue: "—", locale: "en-US" });
    case "actions": return (
        <ModuleTableActions className="justify-center">
          <ModuleTableActionButton
            variant="view"
            label={`View ${record.name}`}
            onClick={() => onView(record)}
          />
          <ModuleTableActionButton
            variant="edit"
            label={`Edit ${record.name}`}
            onClick={() => onEdit(record)}
          />
          <ModuleTableActionButton
            variant={record.status === "Active" ? "inactive" : "active"}
            label={
              record.status === "Active"
                ? `Set ${record.name} inactive`
                : `Set ${record.name} active`
            }
            onClick={() => onToggleStatus(record)}
          />
        </ModuleTableActions>
    );
    default: return null;
  }
}
