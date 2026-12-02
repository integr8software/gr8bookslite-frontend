"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import { parseSalesQuotationImportRows, previewSalesQuotationImportRows, salesQuotationImportFields, suggestSalesQuotationImportMapping, type SalesQuotationImportField, type SalesQuotationImportMapping } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationImportData";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";

type SavedImport = { name: string; columns: Array<{ header: string; field: SalesQuotationImportField | "itemCode" }>; rows: string[][] };
const emptyMapping = (): SalesQuotationImportMapping => ({ itemName: -1, quantity: -1, uom: -1, unitPrice: -1, discountType: -1 });
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();

export function SalesQuotationImportPanel({ isReadonly, discountReadonly, itemOptions, discountOptions, onImport, documentName = "Sales Quotation" }: { isReadonly: boolean; discountReadonly: boolean; itemOptions: ItemRecord[]; discountOptions: Discount[]; onImport: (items: SalesQuotationItem[]) => void; documentName?: "Sales Quotation" | "Sales Order" | "Sales Invoice" }) {
  const storageKey = `gr8books:${documentName.toLowerCase().replaceAll(" ", "-")}-import-mappings`;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<SalesQuotationImportMapping>(emptyMapping);
  const [hasHeader, setHasHeader] = useState(true);
  const [previewReady, setPreviewReady] = useState(false);
  const [confirmed, setConfirmed] = useState<Record<number, string>>({});
  const [confirmedDiscounts, setConfirmedDiscounts] = useState<Record<number, string>>({});
  const [excluded, setExcluded] = useState<number[]>([]);
  const [saved, setSaved] = useState<SavedImport[]>([]);
  const [selectedName, setSelectedName] = useState("");
  const [mappingName, setMappingName] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { const value = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]") as unknown; if (Array.isArray(value)) setSaved(value as SavedImport[]); }
    catch { setSaved([]); }
  }, [storageKey]);

  const preview = useMemo(() => previewReady ? previewSalesQuotationImportRows(rows, mapping, hasHeader, itemOptions, discountOptions, confirmed, confirmedDiscounts, excluded, discountReadonly) : [], [previewReady, rows, mapping, hasHeader, itemOptions, discountOptions, confirmed, confirmedDiscounts, excluded, discountReadonly]);
  const ready = preview.filter((row) => row.item).map((row) => row.item as SalesQuotationItem);
  const errors = preview.filter((row) => row.error && row.error !== "Removed by user");

  function parse(source: string) {
    const next = parseSalesQuotationImportRows(source);
    setText(source); setRows(next); setMapping(suggestSalesQuotationImportMapping(next[0] ?? []));
    setHasHeader(Boolean(next.length)); setPreviewReady(false); setConfirmed({}); setConfirmedDiscounts({}); setExcluded([]); setNotice("");
  }

  function applyMapping(template: SavedImport, sourceRows: string[][]) {
    const headers = sourceRows[0] ?? [];
    const next = emptyMapping();
    template.columns.forEach(({ header, field }) => {
      const index = headers.findIndex((value) => normalize(value) === normalize(header));
      if (index < 0) return;
      if (field === "itemName") next.itemName = index;
      else if (field === "itemCode" && next.itemName < 0) next.itemName = index; // Saved mappings from before Item Code was removed.
      else if (field in next) next[field as SalesQuotationImportField] = index;
    });
    setMapping(next); setHasHeader(true); setPreviewReady(false); setConfirmed({}); setConfirmedDiscounts({}); setExcluded([]);
  }

  function saveMapping() {
    const name = mappingName.trim();
    if (!name || !rows.length || !hasHeader) return;
    const columns = salesQuotationImportFields.flatMap(({ id }) => mapping[id] >= 0 ? [{ header: rows[0]?.[mapping[id]] ?? "", field: id }] : []);
    const template = { name, columns, rows };
    const next = [...saved.filter((entry) => normalize(entry.name) !== normalize(name)), template];
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); setSaved(next); setSelectedName(name); setNotice(`Saved mapping “${name}”.`); }
    catch { setNotice("This browser could not save the mapping."); }
  }

  if (isReadonly) return null;
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import" onClick={() => setOpen(true)} />
    <ModuleResizableDialog isOpen={open} closeLabel={`Close ${documentName.toLowerCase()} import`} title={`Import ${documentName} Items`} titleId="sales-item-import-title" description="Paste spreadsheet cells or upload a CSV/TSV file, then map and validate columns." normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]" bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}>
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-emerald-700">{notice}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <label className="font-medium">Upload CSV/TSV <input type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" onChange={async (event) => { const file = event.target.files?.[0]; if (file) parse(await file.text()); }} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => { setHasHeader(event.target.checked); setPreviewReady(false); }} /> First row contains headers</label>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
          <label className="grid min-w-48 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border bg-white px-2 py-1.5" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Monthly item list" /></label>
          <button type="button" disabled={!rows.length || !hasHeader || !mappingName.trim()} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={saveMapping}>Save mapping</button>
          {saved.length > 0 && <>
            <label className="grid min-w-48 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border bg-white px-2 py-1.5" value={selectedName} onChange={(event) => setSelectedName(event.target.value)}><option value="">Choose a saved mapping</option>{saved.map((entry) => <option key={entry.name} value={entry.name}>{entry.name}</option>)}</select></label>
            <button type="button" disabled={!rows.length || !selectedName} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={() => { const template = saved.find((entry) => entry.name === selectedName); if (template) applyMapping(template, rows); }}>Apply mapping</button>
            <button type="button" disabled={!selectedName} className="rounded bg-blue-700 px-3 py-1.5 text-white disabled:opacity-50" onClick={() => { const template = saved.find((entry) => entry.name === selectedName); if (template) { const source = template.rows.map((row) => row.join("\t")).join("\n"); setText(source); setRows(template.rows); applyMapping(template, template.rows); setPreviewReady(true); } }}>Load saved data</button>
          </>}
        </div>
        <textarea aria-label={`Paste ${documentName.toLowerCase()} item rows`} className="min-h-28 w-full rounded border p-2 font-mono" placeholder="Paste Item Name (or Item Code), Qty, UOM, Unit Price, and optional Discount Type" value={text} onChange={(event) => parse(event.target.value)} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-5">{salesQuotationImportFields.map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.label}{field.id === "discountType" ? " (optional)" : ""}<select className="rounded border p-1.5" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setPreviewReady(false); setConfirmedDiscounts({}); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {previewReady && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Item matching and import preview</h3><span>{errors.length} needs review · {ready.length} ready · {excluded.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-full border-collapse text-left"><thead className="sticky top-0 bg-slate-100"><tr>{["Row", "Uploaded Item Name / Code", "Matched Item", "Qty", "UOM", "Unit Price", "Discount Type", "Matched Discount", "Validation", "Action"].map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr></thead><tbody>{preview.map((row) => <tr key={row.row} className={row.error && row.error !== "Removed by user" ? "bg-red-50" : ""}>
            <td className="border-b px-2 py-1.5">{row.row}</td><td className="border-b px-2 py-1.5">{row.name || "—"}</td>
            <td className="border-b px-2 py-1.5">{row.candidates.length > 1 || row.error === "Confirm an item match." ? <select aria-label={`Confirm item match for row ${row.row}`} className="min-w-44 rounded border bg-white p-1" value={confirmed[row.row] ?? ""} onChange={(event) => setConfirmed((current) => ({ ...current, [row.row]: event.target.value }))}><option value="">Choose an item</option>{row.candidates.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.name}</option>)}</select> : row.candidates[0] ? `${row.candidates[0].code} · ${row.candidates[0].name}` : "—"}</td>
            <td className="border-b px-2 py-1.5">{row.quantity || "—"}</td><td className="border-b px-2 py-1.5">{row.uom || "Default"}</td><td className="border-b px-2 py-1.5">{row.unitPrice || "Default"}</td><td className="border-b px-2 py-1.5">{row.discountType || "—"}</td>
            <td className="border-b px-2 py-1.5">{row.discountCanSelect ? <select aria-label={`Select optional discount type for row ${row.row}`} className="min-w-44 rounded border bg-white p-1" value={confirmedDiscounts[row.row] === "none" ? "" : confirmedDiscounts[row.row] ?? row.matchedDiscount?.id ?? ""} onChange={(event) => setConfirmedDiscounts((current) => ({ ...current, [row.row]: event.target.value || "none" }))}><option value="">No discount</option>{row.discountCandidates.map((discount) => <option key={discount.id} value={discount.id}>{discount.name} · {discount.discountType === "Percentage" ? `${discount.amount}%` : discount.amount}</option>)}</select> : row.matchedDiscount?.name ?? "—"}</td>
            <td className="border-b px-2 py-1.5">{row.error || "Ready"}</td><td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => setExcluded((current) => current.includes(row.row) ? current.filter((number) => number !== row.row) : [...current, row.row])}>{excluded.includes(row.row) ? "Restore" : "Remove"}</button></td>
          </tr>)}</tbody></table></div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => setPreviewReady(true)}>Validate and preview</button><button type="button" disabled={!previewReady || errors.length > 0 || !ready.length} className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={() => { onImport(ready); setOpen(false); }}>Import items</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
