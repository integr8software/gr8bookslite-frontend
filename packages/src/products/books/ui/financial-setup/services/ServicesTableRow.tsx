import type {
  ServicesCellContentProps,
  ServicesTableRowProps,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { ServicesStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function ServicesTableRow({
  permissions,
  row,
  onEditService,
  onToggleStatus,
  onViewService,
}: ServicesTableRowProps) {
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <ServicesTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <ServicesCellContent
            columnId={cell.column.id}
            permissions={permissions}
            service={row.original}
            onEditService={onEditService}
            onToggleStatus={onToggleStatus}
            onViewService={onViewService}
          />
        </ServicesTableCell>
      ))}
    </tr>
  );
}

function ServicesCellContent({
  columnId,
  permissions,
  service,
  onEditService,
  onToggleStatus,
  onViewService,
}: ServicesCellContentProps) {
  const nextStatus = service.status === ServicesStatuses.Active ? ServicesStatuses.Inactive : ServicesStatuses.Active;
  const statusActionLabel = service.status === ServicesStatuses.Active ? "Inactivate" : "Activate";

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
                variant={nextStatus === ServicesStatuses.Inactive ? "inactive" : "active"}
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

function ServicesTableCell({ children, className = "text-left" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-4 align-middle text-sm text-darknavy ${className}`}>{children}</td>;
}
