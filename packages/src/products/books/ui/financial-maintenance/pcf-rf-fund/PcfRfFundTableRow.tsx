import type { Row } from "@tanstack/react-table";
import { PcfRfCountSheetFundTypeLabels } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type { PcfRfFund } from "@gr8books/frontend/products/books/types/financial-maintenance/pcf-rf-fund/PcfRfFundTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { formatMoneyNumberDisplayValue } from "@gr8books/frontend/shared/utils/money.util";

export function PcfRfFundTableRow({
  row,
  canEdit,
  onView,
  onEdit,
  onToggleStatus,
}: {
  row: Row<PcfRfFund>;
  canEdit: boolean;
  onView: (fund: PcfRfFund) => void;
  onEdit: (fund: PcfRfFund) => void;
  onToggleStatus: (fund: PcfRfFund) => void;
}) {
  const fund = row.original;
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={`px-4 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
          {cell.column.id === "actions" ? (
            <ModuleTableActions className="w-full min-w-max flex-nowrap !justify-center">
              <ModuleTableActionButton variant="view" label={`View ${fund.fundCode}`} onClick={() => onView(fund)} />
              {canEdit ? <ModuleTableActionButton variant="edit" label={`Edit ${fund.fundCode}`} onClick={() => onEdit(fund)} /> : null}
              {canEdit ? (
                <ModuleTableActionButton
                  variant={fund.isActive ? "inactive" : "active"}
                  label={`${fund.isActive ? "Deactivate" : "Activate"} ${fund.fundCode}`}
                  onClick={() => onToggleStatus(fund)}
                />
              ) : null}
            </ModuleTableActions>
          ) : cell.column.id === "isActive" ? (
            <ModuleStatusBadge status={fund.isActive ? "Active" : "Inactive"} />
          ) : cell.column.id === "fundType" ? (
            PcfRfCountSheetFundTypeLabels[fund.fundType]
          ) : cell.column.id === "authorizedAmount" ? (
            formatMoneyNumberDisplayValue(fund.authorizedAmount)
          ) : cell.column.id === "updatedAt" ? (
            formatDateTime(fund.updatedAt ?? fund.createdAt, { emptyValue: "", locale: "en-US" })
          ) : (
            <span className={`block truncate ${cell.column.id === "fundCode" ? "font-medium" : ""}`} title={String(cell.getValue() ?? "")}>
              {String(cell.getValue() ?? "") || "—"}
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}
