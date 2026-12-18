"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import { bankReconciliationImportFields, emptyBankReconciliationImportMapping, parseBankReconciliationImportRows, positionalBankReconciliationImportMapping, previewBankReconciliationImportRows, suggestBankReconciliationImportMapping, type BankReconciliationImportField, type BankReconciliationImportMapping } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationImportData";
import type { BankReconciliationCheckingItem, BankReconciliationItemType } from "@gr8books/frontend/products/books/types/cash-receipts/bank-reconciliation/BankReconciliationTypes";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";

type SavedImport = { name: string; columns: Array<{ header: string; field: BankReconciliationImportField }>; rows: string[][] };
type Props = { itemType: BankReconciliationItemType; existing: BankReconciliationCheckingItem[]; onImport: (items: BankReconciliationCheckingItem[]) => void };
const storageKey = (itemType: BankReconciliationItemType) => `gr8books:bank-reconciliation-import-mappings:${itemType}`;
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();

export function BankReconciliationImportPanel({ itemType, existing, onImport }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<BankReconciliationImportMapping>(emptyBankReconciliationImportMapping);
  const [hasHeader, setHasHeader] = useState(true);
  const [previewReady, setPreviewReady] = useState(false);
  const [excluded, setExcluded] = useState<number[]>([]);
  const [saved, setSaved] = useState<SavedImport[]>([]);
  const [selectedName, setSelectedName] = useState("");
  const [mappingName, setMappingName] = useState("");
  const [notice, setNotice] = useState("");
  const label = itemType === "deposit" ? "Deposit in Transit" : "Outstanding Checks";

  useEffect(() => {
    try { const value: unknown = JSON.parse(window.localStorage.getItem(storageKey(itemType)) ?? "[]"); if (Array.isArray(value)) setSaved(value as SavedImport[]); }
    catch { setSaved([]); }
  }, [itemType]);

  const preview = useMemo(() => previewReady ? previewBankReconciliationImportRows(rows, mapping, hasHeader, itemType, existing, excluded) : [], [previewReady, rows, mapping, hasHeader, itemType, existing, excluded]);
  const ready = preview.flatMap((row) => row.item ? [row.item] : []);
  const errors = preview.filter((row) => row.error && row.error !== "Removed by user");

  function parse(source: string) {
    const next = parseBankReconciliationImportRows(source);
    const suggested = suggestBankReconciliationImportMapping(next[0] ?? []);
    const header = Object.values(suggested).filter((index) => index >= 0).length >= 2;
    setText(source); setRows(next); setMapping(header ? suggested : positionalBankReconciliationImportMapping(itemType));
    setHasHeader(header); setPreviewReady(false); setExcluded([]); setNotice("");
  }

  function applyMapping(template: SavedImport, sourceRows: string[][]) {
    const next = emptyBankReconciliationImportMapping();
    template.columns.forEach(({ header, field }) => {
      const index = (sourceRows[0] ?? []).findIndex((value) => normalize(value) === normalize(header));
      if (index >= 0 && field in next) next[field] = index;
    });
    setMapping(next); setHasHeader(true); setPreviewReady(false); setExcluded([]);
  }

  function saveMapping() {
    const name = mappingName.trim();
    if (!name || !rows.length || !hasHeader) return;
    const columns = bankReconciliationImportFields.flatMap(({ id }) => mapping[id] >= 0 ? [{ header: rows[0]?.[mapping[id]] ?? "", field: id }] : []);
    if (!columns.length) { setNotice("Map at least one column before saving."); return; }
    const next = [...saved.filter((entry) => normalize(entry.name) !== normalize(name)), { name, columns, rows }];
    try { window.localStorage.setItem(storageKey(itemType), JSON.stringify(next)); setSaved(next); setSelectedName(name); setNotice(`Saved mapping “${name}”.`); }
    catch { setNotice("This browser could not save the mapping."); }
  }

  return <>
    <button type="button" onClick={() => setOpen(true)} className="inline-flex h-9 items-center gap-1 rounded-md border border-skyblue px-3 text-xs font-semibold text-skyblue hover:bg-skyblue/10"><Upload className="h-3.5 w-3.5" />Import {label}</button>
    <ModuleResizableDialog isOpen={open} closeLabel="Close reconciliation import" title={`Import ${label}`} titleId="bank-reconciliation-import-title" description="Paste spreadsheet cells or upload CSV/TSV, map grid columns, validate, then import ready rows." normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]" bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}>
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-darknavy">{notice}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <label className="font-medium">Upload CSV/TSV <input type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" onChange={async (event) => { const file = event.target.files?.[0]; if (file) parse(await file.text()); event.target.value = ""; }} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => { setHasHeader(event.target.checked); setPreviewReady(false); }} /> First row contains headers</label>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
          <label className="grid min-w-48 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border bg-white px-2 py-1.5" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Monthly bank items" /></label>
          <button type="button" disabled={!rows.length || !hasHeader || !mappingName.trim()} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={saveMapping}>Save mapping</button>
          {saved.length > 0 && <>
            <label className="grid min-w-48 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border bg-white px-2 py-1.5" value={selectedName} onChange={(event) => setSelectedName(event.target.value)}><option value="">Choose a saved mapping</option>{saved.map((entry) => <option key={entry.name} value={entry.name}>{entry.name}</option>)}</select></label>
            <button type="button" disabled={!rows.length || !selectedName} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={() => { const template = saved.find((entry) => entry.name === selectedName); if (template) applyMapping(template, rows); }}>Apply mapping</button>
            <button type="button" disabled={!selectedName} className="rounded bg-skyblue px-3 py-1.5 text-white disabled:opacity-50" onClick={() => { const template = saved.find((entry) => entry.name === selectedName); if (template) { setText(template.rows.map((row) => row.join("\t")).join("\n")); setRows(template.rows); applyMapping(template, template.rows); setPreviewReady(true); } }}>Load saved data</button>
          </>}
        </div>
        <textarea aria-label={`Paste ${label} rows`} className="min-h-28 w-full rounded border p-2 font-mono" placeholder="Paste grid columns here" value={text} onChange={(event) => parse(event.target.value)} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{bankReconciliationImportFields.filter((field) => itemType === "check" || field.id !== "checkNo").map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.label}{["checkNo", "remarks", "transacted"].includes(field.id) ? " (optional)" : ""}<select className="rounded border p-1.5" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setPreviewReady(false); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {previewReady && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Checking item preview</h3><span>{errors.length} needs review · {ready.length} ready · {excluded.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-full border-collapse text-left"><thead className="sticky top-0 bg-slate-100"><tr>{["Row", "AppDate", "VCEName", "RefType", "TransNo", ...(itemType === "check" ? ["CheckNo"] : []), "Remarks", "Amount", "Transacted", "Validation", "Action"].map((heading) => <th key={heading} className="border-b px-2 py-1.5 font-semibold">{heading}</th>)}</tr></thead><tbody>{preview.map((row) => <tr key={row.row} className={row.error && row.error !== "Removed by user" ? "bg-red-50" : ""}>
            <td className="border-b px-2 py-1.5">{row.row}</td>{(["appDate", "vceName", "refType", "transNo", ...(itemType === "check" ? ["checkNo"] : []), "remarks", "amount", "transacted"] as BankReconciliationImportField[]).map((field) => <td key={field} className="border-b px-2 py-1.5">{row.values[field] || "—"}</td>)}<td className="border-b px-2 py-1.5">{row.error || "Ready"}</td><td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => setExcluded((current) => current.includes(row.row) ? current.filter((number) => number !== row.row) : [...current, row.row])}>{excluded.includes(row.row) ? "Restore" : "Remove"}</button></td>
          </tr>)}</tbody></table></div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => setPreviewReady(true)}>Validate and preview</button><button type="button" disabled={!previewReady || errors.length > 0 || !ready.length} className="rounded bg-skyblue px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={() => { onImport(ready); setOpen(false); }}>Import items</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
