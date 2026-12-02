"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import { emptyGoodsDetailMapping, goodsDetailImportColumns, parseGoodsDetailRows, previewGoodsDetailRows, suggestGoodsDetailMapping, type GoodsDetailColumn, type GoodsDetailField, type GoodsDetailKind, type GoodsDetailLine, type GoodsDetailMapping } from "@gr8books/frontend/products/books/data/inventory/GoodsDetailImportData";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";

type SavedImport = { name: string; columns: Array<{ header: string; field: GoodsDetailField }>; rows: string[][] };
type Props<T extends GoodsDetailLine> = { kind: GoodsDetailKind; isReadonly: boolean; columns: GoodsDetailColumn[]; itemOptions: ItemRecord[]; onImport: (lines: T[]) => void };
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();

export function GoodsDetailImportPanel<T extends GoodsDetailLine>({ kind, isReadonly, columns, itemOptions, onImport }: Props<T>) {
  const title = kind === "issue" ? "Goods Issue" : "Goods Receipt";
  const storageKey = `gr8books:goods-${kind}-import-mappings`;
  const fields = goodsDetailImportColumns(columns);
  const previewColumns: GoodsDetailColumn[] = kind === "issue"
    ? [...columns, { id: "itemCategory", label: "Item Category" }, { id: "amount", label: "Amount" }, { id: "referenceNo", label: "Ref No." }]
    : columns;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<GoodsDetailMapping>(() => emptyGoodsDetailMapping(columns));
  const [hasHeader, setHasHeader] = useState(true);
  const [previewReady, setPreviewReady] = useState(false);
  const [excluded, setExcluded] = useState<number[]>([]);
  const [confirmed, setConfirmed] = useState<Record<number, string>>({});
  const [saved, setSaved] = useState<SavedImport[]>([]);
  const [selectedName, setSelectedName] = useState("");
  const [mappingName, setMappingName] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]"); if (Array.isArray(value)) setSaved(value as SavedImport[]); }
    catch { setSaved([]); }
  }, [storageKey]);

  const preview = useMemo(() => previewReady ? previewGoodsDetailRows(rows, mapping, hasHeader, kind, fields, itemOptions, confirmed, excluded) : [], [previewReady, rows, mapping, hasHeader, kind, fields, itemOptions, confirmed, excluded]);
  const ready = preview.flatMap((row) => row.line ? [row.line as T] : []);
  const errors = preview.filter((row) => row.error && row.error !== "Removed by user");

  function parse(source: string) {
    const next = parseGoodsDetailRows(source);
    setText(source); setRows(next); setMapping(suggestGoodsDetailMapping(next[0] ?? [], fields));
    setHasHeader(Boolean(next.length)); setPreviewReady(false); setExcluded([]); setConfirmed({}); setNotice("");
  }

  function applyMapping(template: SavedImport, sourceRows: string[][]) {
    const next = emptyGoodsDetailMapping(fields);
    template.columns.forEach(({ header, field }) => {
      const index = (sourceRows[0] ?? []).findIndex((value) => normalize(value) === normalize(header));
      if (index >= 0 && field in next) next[field] = index;
      if (index >= 0 && field === "itemCode" && next.itemName < 0) next.itemName = index;
    });
    setMapping(next); setHasHeader(true); setPreviewReady(false); setExcluded([]); setConfirmed({});
  }

  function saveMapping() {
    const name = mappingName.trim();
    if (!name || !rows.length || !hasHeader) return;
    const selected = fields.flatMap(({ id }) => mapping[id] >= 0 ? [{ header: rows[0]?.[mapping[id]] ?? "", field: id }] : []);
    if (!selected.length) { setNotice("Map at least one column before saving."); return; }
    const next = [...saved.filter((entry) => normalize(entry.name) !== normalize(name)), { name, columns: selected, rows }];
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); setSaved(next); setSelectedName(name); setNotice(`Saved mapping “${name}”.`); }
    catch { setNotice("This browser could not save the mapping."); }
  }

  if (isReadonly) return null;
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import" onClick={() => setOpen(true)} />
    <ModuleResizableDialog isOpen={open} closeLabel={`Close ${title.toLowerCase()} import`} title={`Import ${title}`} titleId={`goods-${kind}-import-title`} description="Paste spreadsheet cells or upload a CSV/TSV file, then map and validate columns." normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]" bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}>
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-emerald-700">{notice}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <label className="font-medium">Upload CSV/TSV <input type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" onChange={async (event) => { const file = event.target.files?.[0]; if (file) parse(await file.text()); event.target.value = ""; }} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => { setHasHeader(event.target.checked); setPreviewReady(false); }} /> First row contains headers</label>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
          <label className="grid min-w-48 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border bg-white px-2 py-1.5" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Monthly item list" /></label>
          <button type="button" disabled={!rows.length || !hasHeader || !mappingName.trim()} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={saveMapping}>Save mapping</button>
          {saved.length > 0 && <>
            <label className="grid min-w-48 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border bg-white px-2 py-1.5" value={selectedName} onChange={(event) => setSelectedName(event.target.value)}><option value="">Choose a saved mapping</option>{saved.map((entry) => <option key={entry.name} value={entry.name}>{entry.name}</option>)}</select></label>
            <button type="button" disabled={!rows.length || !selectedName} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={() => { const template = saved.find((entry) => entry.name === selectedName); if (template) applyMapping(template, rows); }}>Apply mapping</button>
            <button type="button" disabled={!selectedName} className="rounded bg-blue-700 px-3 py-1.5 text-white disabled:opacity-50" onClick={() => { const template = saved.find((entry) => entry.name === selectedName); if (template) { setText(template.rows.map((row) => row.join("\t")).join("\n")); setRows(template.rows); applyMapping(template, template.rows); setPreviewReady(true); } }}>Load saved data</button>
          </>}
        </div>
        <textarea aria-label={`Paste ${title.toLowerCase()} detail rows`} className="min-h-28 w-full rounded border p-2 font-mono" placeholder="Paste Item Code or Item Name, quantity, and optional detail columns" value={text} onChange={(event) => parse(event.target.value)} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{fields.map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.label}<select className="rounded border p-1.5" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setPreviewReady(false); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {previewReady && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Detail import preview</h3><span>{errors.length} needs review · {ready.length} ready · {excluded.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-max border-collapse text-left"><thead className="sticky top-0 z-10 bg-slate-100"><tr><th className="sticky left-0 z-20 border-b bg-slate-100 px-2 py-1.5">Row</th><th className="border-b px-2 py-1.5">Uploaded Item</th><th className="border-b px-2 py-1.5">Matched Item</th>{previewColumns.map((column) => <th key={column.id} className="border-b px-2 py-1.5 font-semibold whitespace-nowrap">{column.label}</th>)}<th className="border-b px-2 py-1.5">Validation</th><th className="border-b px-2 py-1.5">Action</th></tr></thead><tbody>{preview.map((row) => <tr key={row.row} className={row.error && row.error !== "Removed by user" ? "bg-red-50" : ""}>
            <td className="sticky left-0 border-b bg-white px-2 py-1.5">{row.row}</td><td className="border-b px-2 py-1.5">{row.query || "—"}</td>
            <td className="border-b px-2 py-1.5">{row.candidates.length > 1 || row.error === "Confirm an item match." ? <select aria-label={`Confirm item match for row ${row.row}`} className="min-w-44 rounded border bg-white p-1" value={confirmed[row.row] ?? ""} onChange={(event) => setConfirmed((current) => ({ ...current, [row.row]: event.target.value }))}><option value="">Choose an item</option>{row.candidates.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</select> : row.matched ? `${row.matched.code} · ${row.matched.name}` : "—"}</td>
            {previewColumns.map((column) => <td key={column.id} className="border-b px-2 py-1.5 whitespace-nowrap">{String(row.details[column.id as keyof typeof row.details] ?? "") || "—"}</td>)}
            <td className="border-b px-2 py-1.5 whitespace-nowrap">{row.error || "Ready"}</td><td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => setExcluded((current) => current.includes(row.row) ? current.filter((number) => number !== row.row) : [...current, row.row])}>{excluded.includes(row.row) ? "Restore" : "Remove"}</button></td>
          </tr>)}</tbody></table></div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => setPreviewReady(true)}>Validate and preview</button><button type="button" disabled={!previewReady || errors.length > 0 || !ready.length} className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={() => { onImport(ready); setOpen(false); }}>Import items</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
