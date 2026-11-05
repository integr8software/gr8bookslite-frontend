"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import ExcelJS from "exceljs";
import { usePayrollSetupDraft } from "@gr8books/frontend/products/payroll/hooks/payroll-setup/usePayrollSetupDraft";
import { moduleHeaderActionClassNames, ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { CompanySetupProgressCard } from "../../company-setup/CompanySetupProgressCard";

const ledgerKinds = ["Income", "Deduction", "Adjustment"] as const;
type LedgerKind = (typeof ledgerKinds)[number];

export function LedgerTypesPage() {
  const page = usePayrollSetupDraft();
  const [activeKind, setActiveKind] = useState<LedgerKind>("Income");
  const fileInput = useRef<HTMLInputElement>(null);
  const rows = page.values.ledgerTypes.filter((row) => row.kind === activeKind);

  function add() {
    page.addLedgerType(activeKind);
  }

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const worksheet = workbook.worksheets[0];
      if (!worksheet) return;
      const rows = worksheet.getSheetValues().filter((row): row is ExcelJS.CellValue[] => Array.isArray(row) && row.length > 0);
      if (rows.length < 2) return;
      const headers = rows[0].slice(1).map((header) => normalizeLedgerImportHeader(String(header ?? "")));
      const imported = rows.slice(1).map((row) => ({
        kind: activeKind,
        ...Object.fromEntries(headers.map((header, index) => [header, String(row[index + 1] ?? "").trim()])),
      }));
      page.importLedgerTypes(imported);
    } catch {
      return;
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-5 py-5">
      <ModuleHeader
        titleAs="h1"
        title="Payroll Ledger"
        description="Configure income, deduction, and adjustment definitions for your payroll workspace."
      />
      <p className="text-xs font-medium text-darknavy/55">Mock workspace data · Saved in this browser</p>
      <CompanySetupProgressCard />
      <p className="rounded-lg border border-skyblue/25 bg-skyblue/5 px-4 py-3 text-sm text-darknavy/70">
        Income and Deduction IDs are generated automatically when you add or upload entries. Rates are not maintained in this module.
      </p>
      {page.noticeTab === "ledgers" && page.notice ? (
        <p role="status" className="rounded-md border border-darknavy/10 bg-white px-4 py-3 text-sm text-darknavy">
          {page.notice}
        </p>
      ) : null}
      <div className="grid min-w-0 gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#7c8796] bg-white p-2 shadow-sm">
          <div role="tablist" aria-label="Payroll ledger categories" className="flex flex-wrap gap-1">
            {ledgerKinds.map((kind) => (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={activeKind === kind}
                onClick={() => setActiveKind(kind)}
                className={`rounded-md px-4 py-2 text-sm font-semibold ${activeKind === kind ? "bg-skyblue text-white" : "text-darknavy/65 hover:bg-offwhite"}`}
              >
                {kind}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              ref={fileInput}
              data-ledger-template-input
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={upload}
              className="hidden"
            />
            <button type="button" onClick={() => fileInput.current?.click()} className={moduleHeaderActionClassNames.secondary}>
              <Upload className="h-4 w-4" aria-hidden="true" /> Import Payroll Ledger Template
            </button>
          </div>
        </div>
        {page.isLoaded ? (
          <LedgerTypesTable kind={activeKind} rows={rows} onAdd={add} onRemove={page.removeRow} onUpdate={page.updateRow} />
        ) : (
          <p className="text-sm text-darknavy/55">Loading local payroll setup...</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#7c8796] bg-white p-4 shadow-sm">
        <p role="status" className="text-xs text-darknavy/60">
          {page.notice || (page.isDirty ? "Unsaved changes" : "Changes are saved only in this browser.")}
        </p>
        <button
          type="button"
          disabled={!page.isLoaded}
          onClick={() => page.save("ledgers")}
          className={moduleHeaderActionClassNames.primary}
        >
          Save mock changes
        </button>
      </div>
    </div>
  );
}

function LedgerTypesTable({
  kind,
  rows,
  onAdd,
  onRemove,
  onUpdate,
}: {
  kind: LedgerKind;
  rows: Array<Record<string, string>>;
  onAdd: () => void;
  onRemove: (key: "ledgerTypes", id: string) => void;
  onUpdate: (key: "ledgerTypes", id: string, field: string, value: string) => void;
}) {
  const columns = [
    ["code", `${kind} ID`],
    ["entryType", `${kind} Type`],
    ["name", "Description"],
    ["calculationMethod", "Calculation"],
    ["includeInSss", "Include in SSS"],
    ["includeInPagibig", "Include in HDMF"],
    ["includeInPhilhealth", "Include in PHIC"],
    ["taxable", "Taxable"],
    ["includeInThirteenthMonth", "Subject to 13th Mo Pay"],
  ] as const;
  const options: Record<string, string[]> = {
    entryType: ["System", "Recurring", "Manual", "Loan", "Adjustment"],
    calculationMethod: ["Fixed", "Formula", "Balance schedule"],
    includeInSss: ["Yes", "No"],
    includeInPagibig: ["Yes", "No"],
    includeInPhilhealth: ["Yes", "No"],
    taxable: ["Yes", "No"],
    includeInThirteenthMonth: ["Yes", "No"],
  };

  return (
    <section className="overflow-hidden rounded-lg border border-darknavy/50 bg-white text-black shadow-[0_2px_8px_rgba(33,39,56,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-lg border-b border-darknavy/50 bg-slate-50/75 px-3 py-1.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-sm font-bold text-darknavy">Payroll Ledger Details</h2>
          <span className="inline-flex h-6 shrink-0 items-center rounded-full border border-darknavy/10 bg-offwhite px-2.5 text-[11px] font-semibold text-black">
            {rows.length} {rows.length === 1 ? "Ledger Row" : "Ledger Rows"}
          </span>
        </div>
        <button type="button" onClick={onAdd} className={moduleHeaderActionClassNames.primary}>
          ＋ Add Ledger Type
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-[1240px] w-full border-collapse text-sm text-black">
          <thead className="bg-skyblue/14 text-left text-sm font-semibold text-darknavy">
            <tr>
              <th className="sticky left-0 z-30 w-[4.5rem] min-w-[4.5rem] max-w-[4.5rem] border border-[#6f7b8a] bg-[#dbe7f8] px-2 py-0 text-center shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
                No.
              </th>
              {columns.map(([, label]) => (
                <th key={label} className="border border-[#6f7b8a] bg-skyblue/14 px-3 py-0 text-left whitespace-nowrap shadow-sm">
                  <div className="flex min-h-8 items-center">{label}</div>
                </th>
              ))}
              <th className="border border-[#6f7b8a] bg-skyblue/14 px-3 py-0 shadow-sm">
                <div className="flex min-h-8 items-center">Action</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} className="border border-darknavy/10 px-4 py-8 text-center text-darknavy/50">
                  No ledger rows yet. Click Add Ledger Type to create one.
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={row.id} className="align-top hover:bg-offwhite/50">
                  <td className="sticky left-0 z-20 w-[4.5rem] min-w-[4.5rem] max-w-[4.5rem] border-t border-r border-[#8d98a6] bg-offwhite px-3 py-2 text-center text-darknavy/60 shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
                    {index + 1}
                  </td>
                  {columns.map(([field]) => (
                    <td key={field} className="border-t border-r border-[#8d98a6] bg-white p-1">
                      {options[field] ? (
                        <select
                          value={row[field] ?? ""}
                          onChange={(event) => onUpdate("ledgerTypes", row.id, field, event.target.value)}
                          className="h-9 min-w-[120px] w-full border-0 bg-transparent px-2 text-sm text-black focus:ring-1 focus:ring-skyblue"
                        >
                          <option value="">Select</option>
                          {options[field].map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          value={row[field] ?? ""}
                          readOnly={field === "code"}
                          onChange={(event) => onUpdate("ledgerTypes", row.id, field, event.target.value)}
                          className={`h-9 min-w-[130px] w-full border-0 px-2 text-sm text-black focus:ring-1 focus:ring-skyblue ${field === "code" ? "bg-darknavy/5 font-semibold" : "bg-transparent"}`}
                        />
                      )}
                    </td>
                  ))}
                  <td className="border-t border-r border-[#8d98a6] bg-white px-2 py-2">
                    <button
                      type="button"
                      onClick={() => onRemove("ledgerTypes", row.id)}
                      className="text-xs font-semibold text-coralpink hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="border-t border-darknavy/10 bg-offwhite/60 px-4 py-3 text-xs text-darknavy/55">
        Use the horizontal scrollbar to view all ledger fields.
      </div>
    </section>
  );
}

function normalizeLedgerImportHeader(header: string) {
  const normalized = header.trim().toLowerCase().replace(/\s+/g, " ");
  const headerMap: Record<string, string> = {
    "ledger kind": "kind",
    kind: "kind",
    "income type": "entryType",
    "deduction type": "entryType",
    "adjustment type": "entryType",
    description: "name",
    calculation: "calculationMethod",
    "include in hdmf": "includeInPagibig",
    "include in phic": "includeInPhilhealth",
    "subject to 13th mo pay": "includeInThirteenthMonth",
  };
  return headerMap[normalized] ?? normalized.replace(/[^a-z0-9]+(.)/g, (_, character: string) => character.toUpperCase());
}
