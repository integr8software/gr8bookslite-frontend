import type { ReactNode } from "react";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { CollectionTypeStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/collection-type/CollectionTypeConstants";
import type {
  CollectionType,
  CollectionTypePermissions,
  CollectionTypeTableRowProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CollectionTypeTableRow({
  row,
  permissions,
  onEdit,
  onToggleStatus,
  onView,
  onEditCollectionType,
  onViewCollectionType,
}: CollectionTypeTableRowProps) {
  const handleEdit = onEdit ?? onEditCollectionType ?? (() => {});
  const handleView = onView ?? onViewCollectionType ?? (() => {});

  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <CollectionTypeTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <CollectionTypeCellContent
            columnId={cell.column.id}
            collectionType={row.original}
            permissions={permissions}
            onEdit={handleEdit}
            onToggleStatus={onToggleStatus}
            onView={handleView}
          />
        </CollectionTypeTableCell>
      ))}
    </tr>
  );
}

function CollectionTypeCellContent({
  columnId,
  collectionType,
  permissions,
  onEdit,
  onToggleStatus,
  onView,
}: {
  columnId: string;
  collectionType: CollectionType;
  permissions: CollectionTypePermissions;
  onEdit: (account: CollectionType) => void;
  onToggleStatus: (account: CollectionType) => void;
  onView: (account: CollectionType) => void;
}) {
  const nextStatus =
    collectionType.status === CollectionTypeStatuses.Active ? CollectionTypeStatuses.Inactive : CollectionTypeStatuses.Active;
  const statusActionLabel = collectionType.status === CollectionTypeStatuses.Active ? "Inactivate" : "Activate";

  switch (columnId) {
    case "collectionTypeName":
      return <span className="font-medium text-darknavy">{collectionType.collectionTypeName}</span>;
    case "description":
      return (
        <span className="block truncate text-darknavy/75" title={collectionType.description}>
          {collectionType.description || "-"}
        </span>
      );
    case "accountCode":
      return (
        <div className="grid gap-1.5">
          {collectionType.generatedAccounts.map((generated) => (
            <span
              key={`${generated.role}-${generated.chartAccountId}`}
              className="block truncate font-semibold text-darknavy"
              title={generated.accountCode}
            >
              {generated.accountCode}
            </span>
          ))}
        </div>
      );
    case "accountName":
      return (
        <div className="grid gap-1.5">
          {collectionType.generatedAccounts.map((generated) => (
            <span
              key={`${generated.role}-${generated.chartAccountId}`}
              className="block truncate text-darknavy/75"
              title={generated.accountTitle}
            >
              {generated.accountTitle}
            </span>
          ))}
        </div>
      );
    case "status":
      return <ModuleStatusBadge status={collectionType.status} />;
    case "createdBy":
      return <span>{collectionType.createdBy ?? ""}</span>;
    case "createdAt":
      return <span>{formatDateTime(collectionType.createdAt)}</span>;
    case "updatedBy":
      return <span>{collectionType.updatedBy ?? ""}</span>;
    case "updatedAt":
      return <span>{formatDateTime(collectionType.updatedAt)}</span>;
    case "actions":
      return (
        <ModuleTableActions className="w-full !justify-center">
          <ModuleTableActionButton
            variant="view"
            onClick={() => onView(collectionType)}
            label={`View ${collectionType.collectionTypeName}`}
          />
          {permissions.canUpdate ? (
            <ModuleTableActionButton
              variant="edit"
              onClick={() => onEdit(collectionType)}
              label={`Edit ${collectionType.collectionTypeName}`}
            />
          ) : null}
          {permissions.canCancel ? (
            <ModuleTableActionButton
              variant={nextStatus === CollectionTypeStatuses.Inactive ? "inactive" : "active"}
              onClick={() => onToggleStatus(collectionType)}
              label={`${statusActionLabel} ${collectionType.collectionTypeName}`}
            />
          ) : null}
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function CollectionTypeTableCell({ className = "text-left", children }: { className?: string; children: ReactNode }) {
  return <td className={`px-4 py-4 align-middle text-sm text-darknavy ${className}`}>{children}</td>;
}
