import type {
  DiscountsPermissions,
  DiscountsTableRecord,
  DiscountsTableRowProps,
} from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { DiscountsStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function DiscountsTableRow({
  discount,
  permissions,
  row,
  onEditDiscount,
  onToggleStatus,
  onViewDiscount,
}: DiscountsTableRowProps) {
  const visibleCells = row?.getVisibleCells();

  return (
    <tr className="module-table-row">
      {visibleCells
        ? visibleCells.map((cell) => (
            <DiscountsTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
              <DiscountsCellContent
                columnId={cell.column.id}
                discount={discount}
                permissions={permissions}
                onEditDiscount={onEditDiscount}
                onToggleStatus={onToggleStatus}
                onViewDiscount={onViewDiscount}
              />
            </DiscountsTableCell>
          ))
        : null}
    </tr>
  );
}

function DiscountsCellContent({
  columnId,
  discount,
  permissions,
  onEditDiscount,
  onToggleStatus,
  onViewDiscount,
}: {
  columnId: string;
  discount: DiscountsTableRecord;
  permissions: DiscountsPermissions;
  onEditDiscount: (discount: DiscountsTableRecord) => void;
  onToggleStatus: (discount: DiscountsTableRecord) => void;
  onViewDiscount: (discount: DiscountsTableRecord) => void;
}) {
  const nextStatus = discount.status === DiscountsStatuses.Active ? DiscountsStatuses.Inactive : DiscountsStatuses.Active;
  const statusActionLabel = discount.status === DiscountsStatuses.Active ? "Deactivate" : "Activate";

  switch (columnId) {
    case "name":
      return <span className="font-medium text-darknavy">{discount.name}</span>;
    case "description":
      return (
        <span className="block truncate text-darknavy/75" title={discount.description}>
          {discount.description}
        </span>
      );
    case "type":
      return <span>{discount.type}</span>;
    case "discountType":
      return <span>{discount.discountType}</span>;
    case "amount":
      return <span>{discount.amountLabel}</span>;
    case "accountCode":
      return <span>{discount.accountCode}</span>;
    case "accountTitle":
      return (
        <span className="block truncate" title={discount.accountTitle}>
          {discount.accountTitle}
        </span>
      );
    case "status":
      return <ModuleStatusBadge status={discount.status} />;
    case "createdBy":
      return <span>{discount.createdBy ?? ""}</span>;
    case "createdAt":
      return <span>{formatDateTime(discount.createdAt)}</span>;
    case "updatedBy":
      return <span>{discount.updatedBy ?? ""}</span>;
    case "updatedAt":
      return <span>{formatDateTime(discount.updatedAt)}</span>;
    case "actions":
      return (
        <ModuleTableActions data-spotlight-id="maintenance-record-actions" className="w-full min-w-max flex-nowrap !justify-center">
          <ModuleTableActionButton
            variant="view"
            onClick={() => onViewDiscount(discount)}
            data-spotlight-id="maintenance-record-view"
            label={`View ${discount.name}`}
          />
          {permissions.canUpdate ? (
            <>
              <ModuleTableActionButton
                variant="edit"
                onClick={() => onEditDiscount(discount)}
                data-spotlight-id="maintenance-record-edit"
                label={`Edit ${discount.name}`}
              />
              <ModuleTableActionButton
                variant={nextStatus === DiscountsStatuses.Inactive ? "inactive" : "active"}
                onClick={() => onToggleStatus(discount)}
                data-spotlight-id="maintenance-record-status"
                label={`${statusActionLabel} ${discount.name}`}
              />
            </>
          ) : null}
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function DiscountsTableCell({ className = "text-left", children }: { className?: string; children: React.ReactNode }) {
  return <td className={`px-4 py-4 align-middle text-sm text-darknavy ${className}`}>{children}</td>;
}
