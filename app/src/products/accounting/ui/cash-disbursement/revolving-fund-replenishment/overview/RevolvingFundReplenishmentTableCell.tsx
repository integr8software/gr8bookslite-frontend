import type { ReactNode } from "react";
import type { RevolvingFundReplenishmentRecord } from "@/app/src/products/accounting/types/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { ModuleStatusBadge } from "@/app/src/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTooltip } from "@/app/src/shared/ui/modules/feedback/ModuleTooltip";
import { joinClasses, moduleAccentClassNames } from "@/app/src/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@/app/src/shared/utils/currency.util";
import { formatDate } from "@/app/src/shared/utils/date.util";

export function renderRevolvingFundReplenishmentTableCell(
  columnId: string,
  record: RevolvingFundReplenishmentRecord,
  renderActions: () => ReactNode,
) {
  if (columnId === "transactionNo") {
    return <span className={joinClasses("font-semibold", moduleAccentClassNames.iconText)}>{record.transactionNo}</span>;
  }
  if (columnId === "amount") {
    return <span className="font-semibold tabular-nums">{formatCurrency(record.amount)}</span>;
  }
  if (columnId === "documentDate" || columnId === "createdAt" || columnId === "updatedAt") {
    return formatDate(record[columnId], { emptyValue: "" });
  }
  if (columnId === "status") {
    return <div className="flex w-full justify-center"><ModuleStatusBadge status={record.status} /></div>;
  }
  if (columnId === "remarks") {
    const remarks = record.remarks.trim();
    const content = <span className="line-clamp-3 whitespace-pre-line leading-5">{remarks || "-"}</span>;

    return remarks ? (
      <ModuleTooltip
        align="start"
        className="min-w-0 max-w-full"
        contentClassName="max-w-sm whitespace-pre-line"
        position="top"
        title="Remarks"
        description={remarks}
      >
        {content}
      </ModuleTooltip>
    ) : content;
  }
  if (columnId === "actions") return renderActions();
  return undefined;
}
