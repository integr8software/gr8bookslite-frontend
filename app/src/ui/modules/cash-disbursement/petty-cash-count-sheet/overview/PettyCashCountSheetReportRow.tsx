import { flexRender, type Row } from "@tanstack/react-table";
import { Printer } from "lucide-react";
import type { PettyCashCountSheetRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetTypes";
import { getColumnMetaClassName, joinClasses } from "@/app/src/ui/shared/module/module-table/utils";

const money = (value: number) => `₱${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const moneyColumns = new Set(["totalCashOnHand", "totalChecksOnHand", "totalOutstandingPcvs", "actualPettyCashOnHand", "overShortAmount"]);

export function PettyCashCountSheetReportRow({ row, onPreview }: {
  row: Row<PettyCashCountSheetRecord>;
  onPreview: (record: PettyCashCountSheetRecord) => void;
}) {
  return (
    <tr className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
      {row.getVisibleCells().map((cell) => {
        const id = cell.column.id;
        const value = cell.getValue();
        return (
          <td key={cell.id} className={joinClasses("px-4 py-3 align-middle text-sm", getColumnMetaClassName(cell.column.columnDef.meta))}>
            {id === "actions" ? (
              <button type="button" onClick={() => onPreview(row.original)} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold text-skyblue hover:bg-skyblue/10" aria-label={`Preview ${row.original.sheetNo}`}>
                <Printer className="h-4 w-4" aria-hidden="true" /> Preview
              </button>
            ) : moneyColumns.has(id) ? (
              <span className={id === "overShortAmount" && Number(value) < 0 ? "font-semibold text-rose-700" : "font-medium"}>{money(Number(value) || 0)}</span>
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
