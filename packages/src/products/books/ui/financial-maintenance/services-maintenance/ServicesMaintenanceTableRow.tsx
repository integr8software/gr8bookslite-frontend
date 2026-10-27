import type {
  ServicesMaintenanceCellContentProps,
  ServicesMaintenanceTableRowProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/services-maintenance/ServicesMaintenanceTypes";
import { ServicesMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/services-maintenance/ServicesMaintenanceConstants";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function ServicesMaintenanceTableRow({
  permissions,
  row,
  onEditService,
  onToggleStatus,
  onViewService,
}: ServicesMaintenanceTableRowProps) {
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <ServicesMaintenanceTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <ServicesMaintenanceCellContent
            columnId={cell.column.id}
            permissions={permissions}
            service={row.original}
            onEditService={onEditService}
            onToggleStatus={onToggleStatus}
            onViewService={onViewService}
          />
        </ServicesMaintenanceTableCell>
      ))}
    </tr>
  );
}

function ServicesMaintenanceCellContent({
  columnId,
  permissions,
  service,
  onEditService,
  onToggleStatus,
  onViewService,
}: ServicesMaintenanceCellContentProps) {
  const nextStatus = service.status === ServicesMaintenanceStatuses.Active ? ServicesMaintenanceStatuses.Inactive : ServicesMaintenanceStatuses.Active;
  const statusActionLabel = service.status === ServicesMaintenanceStatuses.Active ? "Inactivate" : "Activate";

  switch (columnId) {
    case "serviceName":
      return <span className="font-medium text-darknavy">{service.serviceName}</span>;
    case "serviceType":
      return <span>{service.serviceType}</span>;
    case "description":
      return (
        <span className="block truncate text-darknavy/70" title={service.description}>
          {service.description}
        </span>
      );
    case "revenueAccountCode":
      return <span className="font-mono text-darknavy/80">{service.revenueAccountCode}</span>;
    case "revenueAccountTitle":
      return (
        <span className="block truncate text-darknavy/75" title={service.revenueAccountTitle}>
          {service.revenueAccountTitle}
        </span>
      );
    case "status":
      return <ModuleStatusBadge status={service.status} />;
    case "createdBy":
      return <span>{service.createdBy ?? ""}</span>;
    case "createdAt":
      return <span>{formatDateTime(service.createdAt, { emptyValue: "", locale: "en-US" })}</span>;
    case "updatedBy":
      return <span>{service.updatedBy ?? ""}</span>;
    case "updatedAt":
      return <span>{formatDateTime(service.updatedAt, { emptyValue: "", locale: "en-US" })}</span>;
    case "actions":
      return (
        <ModuleTableActions className="w-full !justify-center">
          <ModuleTableActionButton variant="view" onClick={() => onViewService(service)} label={`View ${service.serviceName}`} />
          {permissions.canUpdate ? (
            <>
              <ModuleTableActionButton variant="edit" onClick={() => onEditService(service)} label={`Edit ${service.serviceName}`} />
              <ModuleTableActionButton
                variant={nextStatus === ServicesMaintenanceStatuses.Inactive ? "inactive" : "active"}
                onClick={() => onToggleStatus(service)}
                label={`${statusActionLabel} ${service.serviceName}`}
              />
            </>
          ) : null}
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function ServicesMaintenanceTableCell({ children, className = "text-left" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-4 align-middle text-sm text-darknavy ${className}`}>{children}</td>;
}
