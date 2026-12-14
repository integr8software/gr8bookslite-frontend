import { useMemo, useState } from "react";
import { AlertTriangle, CircleOff, ListTree, PenLine } from "lucide-react";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import {
  ChartPreviewOptions,
  ChartPreviewPageSize,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import type { ChartAccountImportRow } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

const cellInput = "w-full min-w-0 rounded border border-transparent bg-transparent px-1.5 py-1 hover:border-darknavy/20 focus:border-darknavy/40 focus:bg-white";
const SelectFields = Object.keys(ChartPreviewOptions) as Array<keyof typeof ChartPreviewOptions>;

/** The chart as it will be saved, indented by its parents. Every cell can be fixed before saving. */
export function ChartPreviewTable({ wizard }: { wizard: AccountingSetupWizard }) {
  const { chartRows, chartFailures, editedRows, addedRowNumbers } = wizard;
  const [problemsOnly, setProblemsOnly] = useState(false);
  const [page, setPage] = useState(1);

  const problemsByRow = useMemo(() => {
    const map = new Map<number, string[]>();
    chartFailures.forEach((failure) => map.set(failure.row, [...(map.get(failure.row) ?? []), failure.message]));
    return map;
  }, [chartFailures]);

  const depthByCode = useMemo(() => {
    const byCode = new Map(chartRows.map((row) => [row.accountCode, row]));
    const depth = (row: ChartAccountImportRow) => {
      let count = 0;
      for (let parent = byCode.get(row.parentAccountCode); parent && count < 6; parent = byCode.get(parent.parentAccountCode)) count += 1;
      return count;
    };
    return new Map(chartRows.map((row) => [row.accountCode, depth(row)]));
  }, [chartRows]);

  if (chartRows.length === 0) return null;

  const rows = problemsOnly ? chartRows.filter((row) => problemsByRow.has(row.rowNumber)) : chartRows;
  const pageCount = Math.max(1, Math.ceil(rows.length / ChartPreviewPageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows = rows.slice((safePage - 1) * ChartPreviewPageSize, safePage * ChartPreviewPageSize);
  const rowsWithProblems = problemsByRow.size;
  const toggleProblemsOnly = (value: boolean) => {
    setProblemsOnly(value);
    setPage(1);
  };

  return (
    <div className="mt-4 grid gap-3">
      <ModuleStatisticCards
        compact
        items={[
          { icon: ListTree, label: "Accounts", value: chartRows.length, tone: "blue" },
          { icon: PenLine, label: "Posting accounts", value: chartRows.filter((row) => row.isPostingAccount === "Yes").length, tone: "emerald" },
          { icon: CircleOff, label: "Inactive", value: chartRows.filter((row) => row.status === "INACTIVE").length, tone: "slate" },
          {
            icon: AlertTriangle,
            label: "Rows to fix",
            value: rowsWithProblems,
            tone: rowsWithProblems > 0 ? "red" : "emerald",
            isActive: problemsOnly,
            onClick: rowsWithProblems > 0 ? () => toggleProblemsOnly(!problemsOnly) : undefined,
          },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={problemsOnly} onChange={(event) => toggleProblemsOnly(event.target.checked)} />
          Show only rows to fix
        </label>
        {editedRows.size > 0 && <span className="text-xs text-darknavy/60">{editedRows.size} edited row(s) are checked again when you save.</span>}
      </div>

      <div className="max-h-[60vh] overflow-auto rounded-md border border-darknavy/15">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="sticky top-0 z-[1] bg-offwhite text-xs uppercase text-darknavy/70">
            <tr>
              <th className="px-2 py-2">Row</th>
              <th className="px-2 py-2">Code</th>
              <th className="px-2 py-2">Account Title</th>
              <th className="px-2 py-2">Parent</th>
              <th className="px-2 py-2">Level</th>
              <th className="px-2 py-2">Type</th>
              <th className="px-2 py-2">Nature</th>
              <th className="px-2 py-2">Posting</th>
              <th className="px-2 py-2">Status</th>
              <th className="px-2 py-2">Problem</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const problems = problemsByRow.get(row.rowNumber);
              const edited = editedRows.has(row.rowNumber);
              const update = (field: keyof ChartAccountImportRow) => (value: string) => wizard.updateChartRow(row.rowNumber, field, value);
              return (
                <tr key={row.rowNumber} className={`border-t border-darknavy/10 ${problems && !edited ? "bg-red-50" : row.status === "INACTIVE" ? "text-darknavy/50" : ""}`}>
                  <td className="px-2 py-1 tabular-nums text-darknavy/60">
                    {addedRowNumbers.includes(row.rowNumber) ? <span className="rounded bg-violet-100 px-1.5 py-0.5 text-xs font-semibold text-violet-800">Added</span> : row.rowNumber}
                  </td>
                  <td className="px-2 py-1">
                    {/* Saved on blur, so children follow the final code and not each keystroke. */}
                    <input
                      key={row.accountCode}
                      aria-label={`Account Code, row ${row.rowNumber}`}
                      className={`${cellInput} w-28 font-mono text-xs`}
                      defaultValue={row.accountCode ?? ""}
                      onBlur={(event) => event.target.value.trim() !== (row.accountCode ?? "") && update("accountCode")(event.target.value.trim())}
                    />
                  </td>
                  <td className="px-2 py-1">
                    <div style={{ paddingLeft: `${(depthByCode.get(row.accountCode) ?? 0) * 16}px` }}>
                      <input aria-label={`Account Title, row ${row.rowNumber}`} className={`${cellInput} ${row.isPostingAccount === "Yes" ? "" : "font-semibold"}`} value={row.accountTitle ?? ""} onChange={(event) => update("accountTitle")(event.target.value)} />
                    </div>
                  </td>
                  <td className="px-2 py-1">
                    <input aria-label={`Parent Account Code, row ${row.rowNumber}`} className={`${cellInput} w-24 font-mono text-xs`} value={row.parentAccountCode ?? ""} onChange={(event) => update("parentAccountCode")(event.target.value)} />
                  </td>
                  {SelectFields.map((field) => (
                    <td key={field} className="px-2 py-1">
                      <select aria-label={`${field}, row ${row.rowNumber}`} className={cellInput} value={row[field] ?? ""} onChange={(event) => update(field)(event.target.value)}>
                        {!ChartPreviewOptions[field].some((option) => option === row[field]) && <option value={row[field] ?? ""}>{row[field] || "Choose"}</option>}
                        {ChartPreviewOptions[field].map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                  <td className="px-2 py-1 text-xs text-red-700">{edited && problems ? <span className="text-darknavy/60">Edited; checked on save</span> : problems?.join(" ")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <button type="button" className="rounded border border-darknavy/20 px-2 py-1 disabled:opacity-40" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>
            Previous
          </button>
          <span className="tabular-nums">
            Page {safePage} of {pageCount}
          </span>
          <button type="button" className="rounded border border-darknavy/20 px-2 py-1 disabled:opacity-40" disabled={safePage === pageCount} onClick={() => setPage(safePage + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
