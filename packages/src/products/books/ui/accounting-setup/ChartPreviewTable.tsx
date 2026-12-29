import { useMemo, useState } from "react";
import { AlertTriangle, CircleOff, Lightbulb, ListTree, Lock, PenLine, Plus, Trash2 } from "lucide-react";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import {
  ChartPreviewOptions,
  ChartPreviewPageSize,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import type { ChartAccountImportRow, ChartRowSuggestion } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

const cellInput = "w-full min-w-0 rounded border border-transparent bg-transparent px-1.5 py-1 hover:border-darknavy/20 focus:border-darknavy/40 focus:bg-white disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:border-transparent";
const SelectFields = Object.keys(ChartPreviewOptions) as Array<keyof typeof ChartPreviewOptions>;

export function ChartPreviewTable({ wizard }: { wizard: AccountingSetupWizard }) {
  const { chartRows, chartFailures, chartSuggestions, editedRows, addedRowNumbers } = wizard;
  const [issueFilter, setIssueFilter] = useState<"" | "issues" | "fix" | "suggestions">("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [page, setPage] = useState(1);

  const problemsByRow = useMemo(() => {
    const map = new Map<number, string[]>();
    chartFailures.forEach((failure) => map.set(failure.row, [...(map.get(failure.row) ?? []), failure.message]));
    return map;
  }, [chartFailures]);

  const suggestionsByRow = useMemo(() => {
    const map = new Map<number, ChartRowSuggestion[]>();
    chartSuggestions.forEach((suggestion) => map.set(suggestion.row, [...(map.get(suggestion.row) ?? []), suggestion]));
    return map;
  }, [chartSuggestions]);
  const applicable = chartSuggestions.filter((suggestion) => Object.keys(suggestion.changes).length > 0);
  const applicableSuggestions = applicable.length;
  const applicableFixes = applicable.filter((suggestion) => problemsByRow.has(suggestion.row)).length;
  const applicableImprovements = applicableSuggestions - applicableFixes;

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

  const term = search.trim().toLowerCase();
  const inGroup = (row: ChartAccountImportRow) => {
    for (let code: string | undefined = row.accountCode, guard = 0; code && guard < 8; guard += 1) {
      if (code === groupFilter) return true;
      code = chartRows.find((item) => item.accountCode === code)?.parentAccountCode;
    }
    return false;
  };
  const rows = chartRows.filter(
    (row) =>
      (issueFilter !== "issues" || problemsByRow.has(row.rowNumber) || suggestionsByRow.has(row.rowNumber)) &&
      (issueFilter !== "fix" || (problemsByRow.has(row.rowNumber) && !editedRows.has(row.rowNumber))) &&
      (issueFilter !== "suggestions" || suggestionsByRow.has(row.rowNumber)) &&
      (!term || `${row.accountCode ?? ""} ${row.accountTitle ?? ""}`.toLowerCase().includes(term)) &&
      (!typeFilter || row.accountType === typeFilter) &&
      (!groupFilter || inGroup(row)),
  );
  const groupRows = chartRows.filter((row) => row.isPostingAccount !== "Yes" && row.accountCode);
  const pageCount = Math.max(1, Math.ceil(rows.length / ChartPreviewPageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows = rows.slice((safePage - 1) * ChartPreviewPageSize, safePage * ChartPreviewPageSize);
  const rowsWithProblems = [...problemsByRow.keys()].filter((row) => !editedRows.has(row)).length;
  const toggleIssueFilter = (value: typeof issueFilter) => {
    setIssueFilter((current) => (current === value ? "" : value));
    setPage(1);
  };

  return (
    <div className="mt-4 grid gap-3">
      <ModuleStatisticCards
        compact
        columns="five"
        items={[
          { icon: ListTree, label: "Accounts", value: chartRows.length, tone: "blue" },
          { icon: PenLine, label: "Posting accounts", value: chartRows.filter((row) => row.isPostingAccount === "Yes").length, tone: "emerald" },
          { icon: CircleOff, label: "Inactive", value: chartRows.filter((row) => row.status === "INACTIVE").length, tone: "slate" },
          {
            icon: AlertTriangle,
            label: "Rows to fix",
            value: rowsWithProblems,
            tone: rowsWithProblems > 0 ? "red" : "emerald",
            isActive: issueFilter === "fix",
            onClick: rowsWithProblems > 0 || issueFilter === "fix" ? () => toggleIssueFilter("fix") : undefined,
          },
          {
            icon: Lightbulb,
            label: "Suggestions",
            value: suggestionsByRow.size,
            tone: suggestionsByRow.size > 0 ? "amber" : "slate",
            isActive: issueFilter === "suggestions",
            onClick: suggestionsByRow.size > 0 || issueFilter === "suggestions" ? () => toggleIssueFilter("suggestions") : undefined,
          },
        ]}
      />

      {applicableSuggestions > 0 && (
        <div data-spotlight-id="accounting-setup-suggested-fixes" className="flex flex-wrap items-center gap-2 border border-amber-300 bg-amber-50 px-2 py-1.5 text-sm text-amber-900">
          <span>{applicableSuggestions} suggested fix{applicableSuggestions === 1 ? "" : "es"} change nothing until you apply them. Each row is checked again on Save chart.</span>
          <button type="button" className="rounded border border-amber-700/40 bg-white px-2 py-0.5 font-semibold" onClick={() => wizard.applyAllChartSuggestions()}>
            Apply all ({applicableSuggestions})
          </button>
          {applicableFixes > 0 && (
            <button type="button" className="rounded border border-amber-700/40 bg-white px-2 py-0.5 font-semibold" onClick={() => wizard.applyAllChartSuggestions("fixes")}>
              Apply fixes ({applicableFixes})
            </button>
          )}
          {applicableImprovements > 0 && (
            <button
              type="button"
              className="rounded border border-amber-700/40 bg-white px-2 py-0.5 font-semibold"
              onClick={() => wizard.applyAllChartSuggestions("suggestions")}
            >
              Apply suggestions ({applicableImprovements})
            </button>
          )}
          {chartSuggestions.some((suggestion) => !problemsByRow.has(suggestion.row)) && (
            <button type="button" className="ml-auto rounded border border-amber-700/40 bg-white px-2 py-0.5" onClick={wizard.dismissAllChartSuggestions}>
              Dismiss all
            </button>
          )}
        </div>
      )}

      <div data-spotlight-id="accounting-setup-preview-toolbar" className="flex flex-wrap items-center gap-2 border border-black/10 bg-offwhite/60 p-2 text-sm">
        <input
          type="search"
          aria-label="Search the chart preview"
          placeholder="Search code or title"
          className="h-9 w-full max-w-xs rounded-none border border-black/15 bg-white px-2"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <select aria-label="Filter by group" className="h-9 max-w-[14rem] rounded-none border border-black/15 bg-white px-2" value={groupFilter} onChange={(event) => { setGroupFilter(event.target.value); setPage(1); }}>
          <option value="">All groups</option>
          {groupRows.map((row) => (
            <option key={row.rowNumber} value={row.accountCode}>
              {row.accountCode} {row.accountTitle}
            </option>
          ))}
        </select>
        <select aria-label="Filter by account type" className="h-9 rounded-none border border-black/15 bg-white px-2" value={typeFilter} onChange={(event) => { setTypeFilter(event.target.value); setPage(1); }}>
          <option value="">All types</option>
          {ChartPreviewOptions.accountType.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-black/15 bg-white px-2">
          <input type="checkbox" className="size-4 accent-black" checked={issueFilter === "issues"} onChange={() => toggleIssueFilter("issues")} />
          Issues only
        </label>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-black/15 bg-white px-2">
          <input type="checkbox" className="size-4 accent-black" checked={issueFilter === "fix"} onChange={() => toggleIssueFilter("fix")} />
          Rows to fix only ({rowsWithProblems})
        </label>
        <button type="button" className="ml-auto inline-flex h-9 items-center gap-1 border border-black/15 bg-white px-3" onClick={wizard.addChartRow}>
          <Plus aria-hidden className="size-4" /> Add account
        </button>
        {editedRows.size > 0 && <span className="text-xs text-darknavy/60">{editedRows.size} edited row(s) are checked again when you save.</span>}
      </div>

      <div data-spotlight-id="accounting-setup-step-table" className="max-h-[60vh] overflow-auto border border-black/10">
        <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-[1] bg-offwhite text-xs uppercase text-darknavy/70">
            <tr>
              <th className="border border-black/10 px-2 py-2">Row</th>
              <th className="border border-black/10 px-2 py-2">Code</th>
              <th className="border border-black/10 px-2 py-2">Account Title</th>
              <th className="border border-black/10 px-2 py-2">Parent</th>
              <th className="border border-black/10 px-2 py-2">Level</th>
              <th className="border border-black/10 px-2 py-2">Type</th>
              <th className="border border-black/10 px-2 py-2">Nature</th>
              <th className="border border-black/10 px-2 py-2">Posting</th>
              <th className="border border-black/10 px-2 py-2">Status</th>
              <th className="border border-black/10 px-2 py-2">Problem and fix</th>
              <th className="border border-black/10 px-2 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const problems = problemsByRow.get(row.rowNumber);
              const suggestions = suggestionsByRow.get(row.rowNumber);
              const edited = editedRows.has(row.rowNumber);
              const locked = row.accountLevel === "MAJOR";
              const update = (field: keyof ChartAccountImportRow) => (value: string) => wizard.updateChartRow(row.rowNumber, field, value);
              return (
                <tr key={row.rowNumber} className={`border-t border-darknavy/10 ${problems && !edited ? "bg-red-50" : suggestions ? "bg-amber-50" : row.status === "INACTIVE" ? "text-darknavy/50" : ""}`}>
                  <td className="border border-black/10 px-2 py-1 tabular-nums text-darknavy/60">
                    {addedRowNumbers.includes(row.rowNumber) ? <span className="rounded bg-violet-100 px-1.5 py-0.5 text-xs font-semibold text-violet-800">Added</span> : row.rowNumber}
                  </td>
                  <td className="border border-black/10 px-2 py-1">
                    <input
                      key={row.accountCode}
                      aria-label={`Account Code, row ${row.rowNumber}`}
                      className={`${cellInput} w-28 font-mono text-xs`}
                      defaultValue={row.accountCode ?? ""}
                      onBlur={(event) => event.target.value.trim() !== (row.accountCode ?? "") && update("accountCode")(event.target.value.trim())}
                    />
                  </td>
                  <td className="border border-black/10 px-2 py-1">
                    <div style={{ paddingLeft: `${(depthByCode.get(row.accountCode) ?? 0) * 16}px` }}>
                      <input disabled={locked} aria-label={`Account Title, row ${row.rowNumber}`} className={`${cellInput} ${row.isPostingAccount === "Yes" ? "" : "font-semibold"}`} value={row.accountTitle ?? ""} onChange={(event) => update("accountTitle")(event.target.value)} />
                    </div>
                  </td>
                  <td className="border border-black/10 px-2 py-1">
                    <input disabled={locked} aria-label={`Parent Account Code, row ${row.rowNumber}`} className={`${cellInput} w-24 font-mono text-xs`} value={row.parentAccountCode ?? ""} onChange={(event) => update("parentAccountCode")(event.target.value)} />
                  </td>
                  {SelectFields.map((field) => (
                    <td key={field} className="border border-black/10 px-2 py-1">
                      <select disabled={locked} aria-label={`${field}, row ${row.rowNumber}`} className={cellInput} value={row[field] ?? ""} onChange={(event) => update(field)(event.target.value)}>
                        {!ChartPreviewOptions[field].some((option) => option === row[field]) && <option value={row[field] ?? ""}>{row[field] || "Choose"}</option>}
                        {ChartPreviewOptions[field].filter((option) => locked || option !== "MAJOR").map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                  <td className="border border-black/10 px-2 py-1 text-xs">
                    <div className="text-red-700">{edited && problems ? <span className="text-darknavy/60">Edited; checked on save</span> : problems?.join(" ")}</div>
                    {suggestions?.map((suggestion, index) => (
                      <div key={index} className="mt-1 flex flex-wrap items-center gap-2 text-amber-900">
                        <span>{suggestion.message}</span>
                        {!locked && Object.keys(suggestion.changes).length > 0 && (
                          <button type="button" className="rounded border border-amber-700/40 bg-white px-1.5 py-0.5 font-semibold" onClick={() => wizard.applyChartSuggestion(suggestion)}>
                            Apply
                          </button>
                        )}
                        <button type="button" className="text-darknavy/60 underline" onClick={() => wizard.dismissChartSuggestion(suggestion)}>
                          Dismiss
                        </button>
                      </div>
                    ))}
                  </td>
                  <td className="border border-black/10 px-2 py-1">
                    {locked ? (
                      <span className="inline-flex text-darknavy/50" role="img" aria-label="Major account, fixed" title="Major accounts are fixed">
                        <Lock aria-hidden className="size-4" />
                      </span>
                    ) : (
                      <button type="button" className="text-red-700" aria-label={`Remove row ${row.rowNumber}`} title="Remove from the chart" onClick={() => wizard.removeChartRow(row.rowNumber)}>
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    )}
                  </td>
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
