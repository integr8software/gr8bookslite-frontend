import type { ReactNode } from "react";
import type {
  VehicleTypeRecord,
  VehicleTypeRowActions,
  VehicleTypeTableRowProps,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function VehicleTypesTableRow({ row, ...actions }: VehicleTypeTableRowProps) {
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={`px-4 py-4 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) || "text-left"}`}>
          <VehicleTypeCellContent columnId={cell.column.id} vehicleType={row.original} {...actions} />
        </td>
      ))}
    </tr>
  );
}

function VehicleTypeCellContent({
  columnId,
  vehicleType,
  permissions,
  onEdit,
  onToggleStatus,
  onView,
}: VehicleTypeRowActions & { columnId: string; vehicleType: VehicleTypeRecord }): ReactNode {
  switch (columnId) {
    case "code":
      return <span className="font-semibold text-darknavy">{vehicleType.code}</span>;
    case "name":
      return <span className="font-medium text-darknavy">{vehicleType.name}</span>;
    case "description":
      return (
        <span className="block truncate text-darknavy/75" title={vehicleType.description}>
          {vehicleType.description}
        </span>
      );
    case "status":
      return <ModuleStatusBadge status={vehicleType.status} />;
    case "createdBy":
      return <span>{vehicleType.createdBy ?? ""}</span>;
    case "createdAt":
      return <span>{formatDateTime(vehicleType.createdAt, { emptyValue: "", locale: "en-US" })}</span>;
    case "updatedBy":
      return <span>{vehicleType.updatedBy ?? ""}</span>;
    case "updatedAt":
      return <span>{formatDateTime(vehicleType.updatedAt ?? undefined, { emptyValue: "", locale: "en-US" })}</span>;
    case "actions": {
      const isActive = vehicleType.status === "Active";
      return (
        <ModuleTableActions data-spotlight-id="maintenance-record-actions" className="w-full !justify-center">
          <ModuleTableActionButton variant="view" onClick={() => onView(vehicleType)} label={`View ${vehicleType.name}`} />
          {permissions.canUpdate ? (
            <>
              <ModuleTableActionButton variant="edit" onClick={() => onEdit(vehicleType)} label={`Edit ${vehicleType.name}`} />
              <ModuleTableActionButton
                variant={isActive ? "inactive" : "active"}
                onClick={() => onToggleStatus(vehicleType)}
                label={`${isActive ? "Deactivate" : "Activate"} ${vehicleType.name}`}
              />
            </>
          ) : null}
        </ModuleTableActions>
      );
    }
    default:
      return null;
  }
}
