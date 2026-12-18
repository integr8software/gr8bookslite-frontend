"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { PurchaseOrderItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { emptyPurchaseOrderImportMapping, parsePurchaseOrderImportRows, previewPurchaseOrderImportRows, purchaseOrderImportFields, suggestPurchaseOrderImportMapping, type PurchaseOrderImportField, type PurchaseOrderImportMapping } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderImportData";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";

type SavedImport = { name: string; columns: Array<{ header: string; field: PurchaseOrderImportField }>; rows: string[][] };
type Props = { isReadonly: boolean; purchaseType: string; vatInclusiveMode: "VAT Inc" | "VAT Ex"; itemOptions: ItemRecord[]; serviceOptions: ServiceMaintenanceOptionResponseDto[]; onImport: (items: PurchaseOrderItem[]) => void };
const storageKey = "gr8books:purchase-order-import-mappings";
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();

export function PurchaseOrderImportPanel({ isReadonly, purchaseType, vatInclusiveMode, itemOptions, serviceOptions, onImport }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<PurchaseOrderImportMapping>(emptyPurchaseOrderImportMapping);
  const [hasHeader, setHasHeader] = useState(true);
  const [previewReady, setPreviewReady] = useState(false);
  const [confirmed, setConfirmed] = useState<Record<number, string>>({});
  const [excluded, setExcluded] = useState<number[]>([]);
  const [saved, setSaved] = useState<SavedImport[]>([]);
  const [selectedName, setSelectedName] = useState("");
  const [mappingName, setMappingName] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]"); if (Array.isArray(value)) setSaved(value as SavedImport[]); }
    catch { setSaved([]); }
  }, []);

  const preview = useMemo(() => previewReady ? previewPurchaseOrderImportRows(rows, mapping, hasHeader, purchaseType, vatInclusiveMode, itemOptions, serviceOptions, confirmed, excluded) : [], [previewReady, rows, mapping, hasHeader, purchaseType, vatInclusiveMode, itemOptions, serviceOptions, confirmed, excluded]);
  const ready = preview.flatMap((row) => row.item ? [row.item] : []);
  const errors = preview.filter((row) => row.error && row.error !== "Removed by user");

  function parse(source: string) {
    const next = parsePurchaseOrderImportRows(source);
    setText(source); setRows(next); setMapping(suggestPurchaseOrderImportMapping(next[0] ?? []));
    setHasHeader(Boolean(next.length)); setPreviewReady(false); setConfirmed({}); setExcluded([]); setNotice("");
  }

  function applyMapping(template: SavedImport, sourceRows: string[][]) {
    const next = emptyPurchaseOrderImportMapping();
    template.columns.forEach(({ header, field }) => {
      const index = (sourceRows[0] ?? []).findIndex((value) => normalize(value) === normalize(header));
      if (index >= 0 && field in next) next[field] = index;
    });
    setMapping(next); setHasHeader(true); setPreviewReady(false); setConfirmed({}); setExcluded([]);
  }

  function saveMapping() {
    const name = mappingName.trim();
    if (!name || !rows.length || !hasHeader) return;
    const columns = purchaseOrderImportFields.flatMap(({ id }) => mapping[id] >= 0 ? [{ header: rows[0]?.[mapping[id]] ?? "", field: id }] : []);
    if (!columns.length) { setNotice("Map at least one column before saving."); return; }
    const next = [...saved.filter((entry) => normalize(entry.name) !== normalize(name)), { name, columns, rows }];
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); setSaved(next); setSelectedName(name); setNotice(`Saved mapping “${name}”.`); }
    catch { setNotice("This browser could not save the mapping."); }
  }

  if (isReadonly) return null;
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import Details" onClick={() => setOpen(true)} />
    <ModuleResizableDialog isOpen={open} closeLabel="Close purchase order import" title="Import Purchase Order Details" titleId="purchase-order-import-title" description="Paste spreadsheet cells or upload a CSV/TSV file, then map and validate columns." normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]" bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}>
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
        <textarea aria-label="Paste purchase order detail rows" className="min-h-28 w-full rounded border p-2 font-mono" placeholder="Paste Item Name or Code, PO Qty, Price, and optional details" value={text} onChange={(event) => parse(event.target.value)} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{purchaseOrderImportFields.map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.label}{["uom", "unitPrice", "prQuantity", "lotNo", "discountRate", "color", "brand", "size", "model"].includes(field.id) ? " (optional)" : ""}<select className="rounded border p-1.5" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setPreviewReady(false); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {previewReady && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Item matching and import preview</h3><span>{errors.length} needs review · {ready.length} ready · {excluded.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-full border-collapse text-left"><thead className="sticky top-0 bg-slate-100"><tr>{["Row", "Uploaded Item Name / Code", "Matched Item / Service", "PO Qty", "Price", "Validation", "Action"].map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr></thead><tbody>{preview.map((row) => <tr key={row.row} className={row.error && row.error !== "Removed by user" ? "bg-red-50" : ""}>
            <td className="border-b px-2 py-1.5">{row.row}</td><td className="border-b px-2 py-1.5">{row.name || "—"}</td>
            <td className="border-b px-2 py-1.5">{row.candidates.length > 1 || row.error === "Confirm an item or service match." ? <select aria-label={`Confirm item match for row ${row.row}`} className="min-w-44 rounded border bg-white p-1" value={confirmed[row.row] ?? ""} onChange={(event) => setConfirmed((current) => ({ ...current, [row.row]: event.target.value }))}><option value="">Choose a match</option>{row.candidates.map((candidate) => <option key={`${candidate.kind}:${candidate.id}`} value={`${candidate.kind}:${candidate.id}`}>{candidate.kind === "item" ? "Item" : "Service"} · {candidate.name}</option>)}</select> : row.candidates[0]?.name ?? "—"}</td>
            <td className="border-b px-2 py-1.5">{row.quantityText || "—"}</td><td className="border-b px-2 py-1.5">{row.priceText || "Default"}</td><td className="border-b px-2 py-1.5">{row.error || "Ready"}</td><td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => setExcluded((current) => current.includes(row.row) ? current.filter((number) => number !== row.row) : [...current, row.row])}>{excluded.includes(row.row) ? "Restore" : "Remove"}</button></td>
          </tr>)}</tbody></table></div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => setPreviewReady(true)}>Validate and preview</button><button type="button" disabled={!previewReady || errors.length > 0 || !ready.length} className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={() => { onImport(ready); setOpen(false); }}>Import items</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
