import { flexRender, type Row } from "@tanstack/react-table";
import {
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetMoneyColumns,
  PcfRfCountSheetStatusLabels,
  PcfRfSettlementStatusLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import type { PcfRfCountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { formatPcfRfCountTime } from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";
import { PcfRfCountSheetRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/overview/PcfRfCountSheetRecordActions";

export function PcfRfCountSheetTableRow({ row, onPreview, onDeleted }: {
  row: Row<PcfRfCountSheetRecord>;
  onPreview: (record: PcfRfCountSheetRecord) => void;
  onDeleted: () => void;
}) {
  return (
    <tr className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
      {row.getVisibleCells().map((cell) => {
        const id = cell.column.id;
        const value = cell.getValue();
        return (
          <td key={cell.id} className={joinClasses("px-4 py-4 align-middle text-sm text-darknavy",getColumnMetaClassName(cell.column.columnDef.meta))}>
            {id === "actions" ? (
              <PcfRfCountSheetRecordActions record={row.original} onPreview={onPreview} onDeleted={onDeleted} />
            ) : PcfRfCountSheetMoneyColumns.has(id) ? (
              <span className={joinClasses("font-semibold tabular-nums", id === "overShortAmount" && Number(value) < 0 && "text-coralpink")}>
                {formatCurrency(Number(value) || 0)}
              </span>
            ) : id === "createdBy" || id === "updatedBy" ? (
              <span>{String(value || "—")}</span>
            ) : id === "countDate" ? (
              <span>
                {row.original.countDate
                  ? `${formatTransactionDisplayDate(row.original.countDate)} ${formatPcfRfCountTime(row.original.countTime)}`.trim()
                  : "—"}
              </span>
            ) : id === "createdAt" || id === "updatedAt" ? (
              <span>{value ? formatTransactionDisplayDate(String(value)) : "—"}</span>
            ) : id === "fundType" ? (
              <span>{PcfRfCountSheetFundTypeLabels[value === "REVOLVING_FUND" ? "REVOLVING_FUND" : "PETTY_CASH"]}</span>
            ) : id === "settlementStatus" ? (
              <span>{PcfRfSettlementStatusLabels[row.original.settlementStatus]}</span>
            ) : id === "status" ? (
              <ModuleStatusBadge status={PcfRfCountSheetStatusLabels[row.original.status]} />
            ) : id === "sheetNo" ? (
              <button type="button" onClick={() => onPreview(row.original)} className="font-semibold text-skyblue hover:underline">{String(value)}</button>
            ) : flexRender(cell.column.columnDef.cell, cell.getContext()) ?? String(value ?? "")}
          </td>
        );
      })}
    </tr>
  );
}
