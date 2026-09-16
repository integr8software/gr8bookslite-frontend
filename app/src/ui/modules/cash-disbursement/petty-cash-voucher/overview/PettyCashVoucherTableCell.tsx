import type { ReactNode } from "react";
import type { PettyCashVoucherRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { ModuleStatusBadge } from "@/app/src/ui/shared/module/ModuleStatusBadge";
import { ModuleTooltip } from "@/app/src/ui/shared/module/ModuleTooltip";
import { joinClasses, moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

export function renderPettyCashVoucherTableCell(columnId: string, record: PettyCashVoucherRecord, renderActions: () => ReactNode) {
  if (columnId === "transactionNo") {
    return <span className={joinClasses("font-semibold", moduleAccentClassNames.iconText)}>{record.transactionNo}</span>;
  }
  if (columnId === "amount" || columnId === "disburseAmount") {
    return <span className="font-semibold tabular-nums">{formatCurrency(record[columnId])}</span>;
  }
  if (columnId === "documentDate" || columnId === "createdAt" || columnId === "updatedAt") {
    return formatDate(record[columnId], { emptyValue: "" });
  }
  if (columnId === "status") {
    return <div className="flex w-full justify-center"><ModuleStatusBadge status={record.status} /></div>;
  }
  if (columnId === "remarks") {
    const remarks = record.remarks.trim();
    const content = <span className="line-clamp-3 whitespace-pre-line leading-5">{remarks || ""}</span>;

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
