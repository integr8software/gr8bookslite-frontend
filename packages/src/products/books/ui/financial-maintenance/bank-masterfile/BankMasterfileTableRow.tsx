import type {
  BankMasterfileCellContentProps,
  BankMasterfileTableRowProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/bank-masterfile/BankMasterfileTypes";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { FileCheck2 } from "lucide-react";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function BankMasterfileTableRow({ row, permissions, onEditBank, onManageCheckTemplates, onToggleStatus, onViewBank }: BankMasterfileTableRowProps) {
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <BankMasterfileTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <BankMasterfileCellContent
            columnId={cell.column.id}
            bank={row.original}
            permissions={permissions}
            onEditBank={onEditBank}
            onManageCheckTemplates={onManageCheckTemplates}
            onToggleStatus={onToggleStatus}
            onViewBank={onViewBank}
          />
        </BankMasterfileTableCell>
      ))}
    </tr>
  );
}

function BankMasterfileCellContent({
  bank,
  columnId,
  permissions,
  onEditBank,
  onManageCheckTemplates,
  onToggleStatus,
  onViewBank,
}: BankMasterfileCellContentProps) {
  const nextStatus = bank.status === "Active" ? "Inactive" : "Active";
  const statusActionLabel = bank.status === "Active" ? "Inactivate" : "Activate";
  const canActivate = bank.status === "Active" || (Boolean(bank.accountNumber.trim()) && Boolean(bank.accountName.trim()));

  switch (columnId) {
    case "bankName":
      return <span className="font-medium text-darknavy">{bank.bankName}</span>;
    case "branch":
      return <span>{bank.branch || ""}</span>;
    case "accountNumber":
      return <span className="font-mono text-darknavy/80">{bank.accountNumber}</span>;
    case "accountTitle":
      return (
        <span className="block truncate text-darknavy/75" title={bank.accountTitle}>
          {bank.accountTitle}
        </span>
      );
    case "accountCode":
      return <span className="font-mono text-darknavy/80">{bank.accountCode}</span>;
    case "currencyCode":
      return <span>{bank.currencyCode || "PHP"}</span>;
    case "isDefault":
      return <span>{bank.isDefault ? "Yes" : "No"}</span>;
    case "status":
      return <ModuleStatusBadge status={bank.status} />;
    case "createdBy":
      return <span>{bank.createdBy ?? ""}</span>;
    case "createdAt":
      return <span>{formatDateTime(bank.createdAt, { emptyValue: "", locale: "en-US" })}</span>;
    case "updatedBy":
      return <span>{bank.updatedBy ?? ""}</span>;
    case "updatedAt":
      return <span>{formatDateTime(bank.updatedAt, { emptyValue: "", locale: "en-US" })}</span>;
    case "actions":
      return (
        <ModuleTableActions className="w-full !justify-center">
          <ModuleTableActionButton variant="view" onClick={() => onViewBank(bank)} label={`View ${bank.bankName}`} />
          {permissions.canUpdate ? (
            <>
              <ModuleTableActionButton
                icon={FileCheck2}
                onClick={() => onManageCheckTemplates(bank)}
                label={`Manage check templates for ${bank.bankName}`}
                title="Check templates"
              />
              <ModuleTableActionButton variant="edit" onClick={() => onEditBank(bank)} label={`Edit ${bank.bankName}`} />
              <ModuleTableActionButton
                variant={nextStatus === "Inactive" ? "inactive" : "active"}
                onClick={() => onToggleStatus(bank)}
                disabled={!canActivate}
                label={`${statusActionLabel} ${bank.bankName}`}
                title={
                  canActivate ? `${statusActionLabel} ${bank.bankName}` : "Complete the account number and account name before activating."
                }
              />
            </>
          ) : null}
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function BankMasterfileTableCell({ className = "text-left", children }: { className?: string; children: React.ReactNode }) {
  return <td className={`px-4 py-4 align-middle text-sm text-darknavy ${className}`}>{children}</td>;
}
