import { flexRender, type Row } from "@tanstack/react-table";
import type { CountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { CountSheetRecordActions } from "./CountSheetRecordActions";

const money = (value: number) => `₱${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const moneyColumns = new Set(["totalCashOnHand", "totalChecksOnHand", "totalOutstandingPcvs", "actualPettyCashOnHand", "overShortAmount"]);

export function CountSheetReportRow({ row, onPreview, onDeleted }: {
  row: Row<CountSheetRecord>;
  onPreview: (record: CountSheetRecord) => void;
  onDeleted: () => void;
}) {
  return (
    <tr className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
      {row.getVisibleCells().map((cell) => {
        const id = cell.column.id;
        const value = cell.getValue();
        return (
          <td key={cell.id} className={joinClasses("px-3 py-2.5 align-middle text-sm", getColumnMetaClassName(cell.column.columnDef.meta))}>
            {id === "actions" ? (
              <CountSheetRecordActions record={row.original} onPreview={onPreview} onDeleted={onDeleted} />
            ) : moneyColumns.has(id) ? (
              <span className={id === "overShortAmount" && Number(value) < 0 ? "font-semibold text-rose-700" : "font-medium"}>{money(Number(value) || 0)}</span>
            ) : id === "createdBy" || id === "updatedBy" ? (
              <span>{String(value || "—")}</span>
            ) : id === "countDate" || id === "createdAt" || id === "updatedAt" ? (
              <span>{value ? formatTransactionDisplayDate(String(value)) : "—"}</span>
            ) : id === "fundType" ? (
              <span>{value === "REVOLVING_FUND" ? "Revolving Fund" : "Petty Cash"}</span>
            ) : id === "status" ? (
              <span className="rounded-full bg-darknavy/5 px-2 py-1 text-xs font-semibold">{String(value)}</span>
            ) : id === "sheetNo" ? (
              <button type="button" onClick={() => onPreview(row.original)} className="font-semibold text-skyblue hover:underline">{String(value)}</button>
            ) : flexRender(cell.column.columnDef.cell, cell.getContext()) ?? String(value ?? "")}
          </td>
        );
      })}
    </tr>
  );
}
