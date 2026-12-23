import { FileSpreadsheet, Sparkles } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  WorkbookFieldLabels,
  WorkbookSheetKindLabels,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import type { WorkbookSheetKind } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

const SheetKinds = Object.keys(WorkbookSheetKindLabels) as WorkbookSheetKind[];

/** What was found in each sheet. The user can change a sheet's use and which column holds each field. */
export function WorkbookMappingPanel({ wizard }: { wizard: AccountingSetupWizard }) {
  const { workbook, mappings } = wizard;
  if (!workbook) return null;

  return (
    <div data-spotlight-id="accounting-setup-workbook-mapping" className="mt-4 rounded-lg border border-skyblue/40 bg-skyblue/10 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold">
          {workbook.source === "AI" ? <Sparkles aria-hidden className="size-4" /> : <FileSpreadsheet aria-hidden className="size-4" />}
          {workbook.source === "AI" ? `AI read ${workbook.fileName}` : `Matched the column names in ${workbook.fileName}`}
        </p>
        <button type="button" className={moduleHeaderActionClassNames.secondary} disabled={Boolean(wizard.busy)} onClick={() => void wizard.refreshChartPreview()}>
          {wizard.busy === "preview" ? "Updating..." : "Update preview"}
        </button>
      </div>
      <p className="mt-1 text-xs text-darknavy/70">Check how each sheet is used. Change a sheet&apos;s use or a column, then update the preview. Bank Accounts and Parties are imported in later steps.</p>

      <ul className="mt-3 grid gap-2">
        {mappings.map((mapping) => {
          const sheet = workbook.sheets.find((item) => item.name === mapping.name);
          const fields = mapping.kind === "UNUSED" ? null : WorkbookFieldLabels[mapping.kind];
          return (
            <li key={mapping.name} className="rounded-md border border-darknavy/10 bg-white p-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold">{mapping.name}</span>
                <span className="text-xs text-darknavy/60">{sheet?.rows.length ?? 0} rows</span>
                <label className="ml-auto flex items-center gap-2 text-sm">
                  Use as
                  <select
                    className="rounded-md border border-darknavy/20 px-2 py-1"
                    value={mapping.kind}
                    onChange={(event) => wizard.updateMapping(mapping.name, (current) => ({ ...current, kind: event.target.value as WorkbookSheetKind, columns: {}, values: {} }))}
                  >
                    {SheetKinds.map((kind) => (
                      <option key={kind} value={kind}>
                        {WorkbookSheetKindLabels[kind]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {fields && sheet && (
                <details className="mt-2" open={mapping.kind === "CHART_OF_ACCOUNTS"}>
                  <summary className="cursor-pointer text-xs font-semibold text-darknavy/70">
                    Columns ({Object.keys(mapping.columns).length} of {Object.keys(fields).length} found)
                  </summary>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(fields).map(([field, label]) => (
                      <label key={field} className="grid gap-1 text-xs">
                        <span className="font-semibold">{label}</span>
                        <select
                          className={`rounded-md border px-2 py-1 text-sm ${mapping.columns[field] ? "border-emerald-300 bg-emerald-50" : "border-darknavy/20"}`}
                          value={mapping.columns[field] ?? ""}
                          onChange={(event) =>
                            wizard.updateMapping(mapping.name, (current) => {
                              const columns = { ...current.columns };
                              const values = { ...current.values };
                              if (event.target.value) columns[field] = event.target.value;
                              else delete columns[field];
                              // Value translations belong to the old column.
                              delete values[field];
                              return { ...current, columns, values };
                            })
                          }
                        >
                          <option value="">Not in file</option>
                          {sheet.headers.map((header) => (
                            <option key={header} value={header}>
                              {header}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
