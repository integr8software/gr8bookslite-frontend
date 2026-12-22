import type { Row } from "@tanstack/react-table";
import { Banknote, CirclePause, CirclePlay, FileText } from "lucide-react";
import { getFundStatusLabel } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsData";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { FundsResponseDtoStatus as FundStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function FundsTableRow({
  row,
  canEdit,
  canCreateCv,
  canCreateDv,
  onView,
  onDetails,
  onGiveFunds,
  onEdit,
  onToggleStatus,
}: {
  row: Row<Fund>;
  canEdit: boolean;
  canCreateCv: boolean;
  canCreateDv: boolean;
  onView: (fund: Fund) => void;
  onDetails: (fund: Fund) => void;
  onGiveFunds: (fund: Fund) => void;
  onEdit: (fund: Fund) => void;
  onToggleStatus: (fund: Fund) => void;
}) {
  const fund = row.original;
  const isActive = fund.status === FundStatus.ACTIVE;
  const canToggle = canEdit && (isActive || fund.status === FundStatus.SUSPENDED);
  const canGiveFunds = (canCreateCv || canCreateDv) && (fund.status === FundStatus.PENDING || isActive) && fund.authorizedLimitAmount != null;
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={`px-4 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
          {cell.column.id === "actions" ? (
            <ModuleTableActions className="w-full min-w-max flex-nowrap !justify-center">
              <ModuleTableActionButton variant="view" label={`View ${fund.fundName}`} onClick={() => onView(fund)} />
              {canEdit && fund.status !== FundStatus.CLOSED && (
                <ModuleTableActionButton variant="edit" label={`Edit ${fund.fundName}`} onClick={() => onEdit(fund)} />
              )}
              <ModuleActionMenu
                label={`More actions for ${fund.fundName}`}
                items={[
                  { type: "button", icon: FileText, label: "Details", onSelect: () => onDetails(fund) },
                  ...(canGiveFunds
                    ? [{ type: "button" as const, icon: Banknote, label: isActive ? "Establish Fund" : "Give Funds", onSelect: () => onGiveFunds(fund) }]
                    : []),
                  ...(canToggle
                    ? [
                        isActive
                          ? { type: "button" as const, icon: CirclePause, label: "Suspend", tone: "warning" as const, onSelect: () => onToggleStatus(fund) }
                          : { type: "button" as const, icon: CirclePlay, label: "Reactivate", onSelect: () => onToggleStatus(fund) },
                      ]
                    : []),
                ]}
              />
            </ModuleTableActions>
          ) : cell.column.id === "status" ? (
            <ModuleStatusBadge status={getFundStatusLabel(fund)} />
          ) : cell.column.id === "authorizedAmount" || cell.column.id === "availableAmount" ? (
            formatCurrency(fund[cell.column.id] ?? 0, fund.currencyCode)
          ) : cell.column.id === "createdAt" || cell.column.id === "updatedAt" ? (
            formatDateTime(fund[cell.column.id] ?? undefined, { emptyValue: "", locale: "en-US" })
          ) : (
            <span className={`block truncate ${cell.column.id === "fundName" ? "font-medium" : ""}`} title={String(cell.getValue() ?? "")}>
              {String(cell.getValue() ?? "")}
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}
