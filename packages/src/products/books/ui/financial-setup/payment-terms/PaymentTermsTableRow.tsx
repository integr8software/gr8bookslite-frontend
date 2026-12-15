import type {
  PaymentTerms,
  PaymentTermsPermissions,
  PaymentTermsTableRowProps,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import {
  PaymentTermsStatuses,
  PaymentTermsTypeLabel,
} from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function PaymentTermsTableRow({ row, permissions, onEditTerm, onToggleStatus, onViewTerm }: PaymentTermsTableRowProps) {
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <PaymentTermsTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <PaymentTermsCellContent
            columnId={cell.column.id}
            term={row.original}
            permissions={permissions}
            onEditTerm={onEditTerm}
            onToggleStatus={onToggleStatus}
            onViewTerm={onViewTerm}
          />
        </PaymentTermsTableCell>
      ))}
    </tr>
  );
}

function PaymentTermsCellContent({
  columnId,
  term,
  permissions,
  onEditTerm,
  onToggleStatus,
  onViewTerm,
}: {
  columnId: string;
  term: PaymentTerms;
  permissions: PaymentTermsPermissions;
  onEditTerm: (term: PaymentTerms) => void;
  onToggleStatus: (term: PaymentTerms) => void;
  onViewTerm: (term: PaymentTerms) => void;
}) {
  const nextStatus = term.status === PaymentTermsStatuses.Active ? PaymentTermsStatuses.Inactive : PaymentTermsStatuses.Active;
  const statusActionLabel = term.status === PaymentTermsStatuses.Active ? "Deactivate" : "Activate";

  switch (columnId) {
    case "name":
      return <span className="font-medium text-darknavy">{term.name}</span>;
    case "termType": {
      const label = PaymentTermsTypeLabel[term.termType] ?? term.termType ?? "Credit Terms";

      return (
        <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
          {label}
        </span>
      );
    }
    case "description":
      return (
        <span className="block truncate text-darknavy/75" title={term.description}>
          {term.description || ""}
        </span>
      );
    case "datemode":
      return <span>{term.datemode}</span>;
    case "period":
      return <span>{term.period}</span>;
    case "status":
      return <ModuleStatusBadge status={term.status} />;
    case "createdBy":
      return <span>{term.createdBy ?? ""}</span>;
    case "createdAt":
      return <span>{formatDateTime(term.createdAt, { emptyValue: "", locale: "en-US" })}</span>;
    case "updatedBy":
      return <span>{term.updatedBy ?? ""}</span>;
    case "updatedAt":
      return <span>{formatDateTime(term.updatedAt, { emptyValue: "", locale: "en-US" })}</span>;
    case "actions":
      return (
        <ModuleTableActions data-spotlight-id="maintenance-record-actions" className="w-full !justify-center">
          <ModuleTableActionButton
            variant="view"
            onClick={() => onViewTerm(term)}
            data-spotlight-id="maintenance-record-view"
            label={`View ${term.name}`}
          />
          {permissions.canUpdate ? (
            <>
              <ModuleTableActionButton
                variant="edit"
                onClick={() => onEditTerm(term)}
                data-spotlight-id="maintenance-record-edit"
                label={`Edit ${term.name}`}
              />
              <ModuleTableActionButton
                variant={nextStatus === PaymentTermsStatuses.Inactive ? "inactive" : "active"}
                onClick={() => onToggleStatus(term)}
                data-spotlight-id="maintenance-record-status"
                label={`${statusActionLabel} ${term.name}`}
              />
            </>
          ) : null}
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function PaymentTermsTableCell({ className = "text-left", children }: { className?: string; children: React.ReactNode }) {
  return <td className={`px-4 py-4 align-middle text-sm text-darknavy ${className}`}>{children}</td>;
}
