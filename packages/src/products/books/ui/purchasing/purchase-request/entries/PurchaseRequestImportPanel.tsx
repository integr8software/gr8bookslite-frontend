"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PurchaseRequestItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { emptyPurchaseRequestImportMapping, parsePurchaseRequestImportRows, previewPurchaseRequestImportRows, purchaseRequestImportFields, suggestPurchaseRequestImportMapping, type PurchaseRequestImportField, type PurchaseRequestImportMapping } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestImportData";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

type Props = { isReadonly: boolean; purchaseType?: string; itemOptions: ItemRecord[]; serviceOptions: ServiceMaintenanceOptionResponseDto[]; responsibilityCenters: ResponsibilityCenter[]; defaultResponsibilityCenter?: { id: string; name: string }; onImport: (items: PurchaseRequestItem[]) => void };
type SavedImport = { name: string; columns: Array<{ header: string; field: PurchaseRequestImportField }>; rows: string[][] };
const storageKey = "gr8books:purchase-request-import-mappings";
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();

export function PurchaseRequestImportPanel({ isReadonly, purchaseType, itemOptions, serviceOptions, responsibilityCenters, defaultResponsibilityCenter, onImport }: Props) {
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<PurchaseRequestImportMapping>(emptyPurchaseRequestImportMapping);
  const [hasHeader, setHasHeader] = useState(true);
  const [previewReady, setPreviewReady] = useState(false);
  const [confirmed, setConfirmed] = useState<Record<number, string>>({});
  const [excluded, setExcluded] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [saved, setSaved] = useState<SavedImport[]>([]);
  const [selectedName, setSelectedName] = useState("");
  const [mappingName, setMappingName] = useState("");

  useEffect(() => {
    try { const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]"); if (Array.isArray(value)) setSaved(value as SavedImport[]); }
    catch { setSaved([]); }
  }, []);
  const preview = useMemo(() => previewReady ? previewPurchaseRequestImportRows(rows, mapping, hasHeader, purchaseType, itemOptions, serviceOptions, responsibilityCenters, defaultResponsibilityCenter, confirmed, excluded) : [], [previewReady, rows, mapping, hasHeader, purchaseType, itemOptions, serviceOptions, responsibilityCenters, defaultResponsibilityCenter, confirmed, excluded]);
  const ready = preview.flatMap((entry) => entry.item ? [entry.item] : []);
  const errors = preview.filter((entry) => entry.error && entry.error !== "Removed by user");

  function parse(source: string) {
    const parsed = parsePurchaseRequestImportRows(source);
    setText(source);
    setRows(parsed);
    setMapping(suggestPurchaseRequestImportMapping(parsed[0] ?? []));
    setHasHeader(Boolean(parsed.length));
    setPreviewReady(false);
    setConfirmed({});
    setExcluded([]);
  }

  function applyMapping(template: SavedImport, sourceRows: string[][]) {
    const next = emptyPurchaseRequestImportMapping();
    template.columns.forEach(({ header, field }) => {
      const index = (sourceRows[0] ?? []).findIndex((value) => normalize(value) === normalize(header));
      if (index >= 0 && field in next) next[field] = index;
    });
    setMapping(next);
    setHasHeader(true);
    setPreviewReady(false);
    setConfirmed({});
    setExcluded([]);
  }

  function saveMapping() {
    const name = mappingName.trim();
    if (!name || !rows.length || !hasHeader) return;
    const columns = purchaseRequestImportFields.flatMap(({ id }) => mapping[id] >= 0 ? [{ header: rows[0]?.[mapping[id]] ?? "", field: id }] : []);
    if (!columns.length) { setNotice("Map at least one column before saving."); return; }
    const next = [...saved.filter((entry) => normalize(entry.name) !== normalize(name)), { name, columns, rows }];
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); setSaved(next); setSelectedName(name); setNotice(`Saved mapping “${name}”.`); }
    catch { setNotice("This browser could not save the mapping."); }
  }

  async function upload(file: File) {
    try {
      const source = await file.text();
      parse(source);
      setFileName(file.name);
      setNotice(parsePurchaseRequestImportRows(source).length ? `Loaded ${file.name}. Review the column mapping.` : "The file has no detail rows.");
    } catch { setNotice("Could not read the uploaded file."); }
  }

  async function suggestWithAssistant() {
    const headers = rows[0] ?? [];
    if (!hasHeader || !headers.length) return;
    const suggested = suggestPurchaseRequestImportMapping(headers);
    setIsSuggesting(true);
    try {
      const response = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: Array<PurchaseRequestImportField | null> }>("/purchasing/purchase-request/import/analyze", { headers });
      const next = { ...suggested };
      const used = new Set(Object.values(next).filter((index) => index >= 0));
      response.data.mapping.forEach((field, index) => { if (field && field in next && next[field] < 0 && !used.has(index)) { next[field] = index; used.add(index); } });
      setMapping(next);
      setNotice(response.data.assistance === "ai" ? "AI suggested column mappings. Review them before importing." : "Known header names were mapped. Review them before importing.");
    } catch {
      setMapping(suggested);
      setNotice("AI mapping is unavailable. Known header names were mapped; review them manually.");
    } finally { setIsSuggesting(false); setPreviewReady(false); }
  }

  if (isReadonly) return null;
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import Details" onClick={() => setOpen(true)} />
    <ModuleResizableDialog isOpen={open} closeLabel="Close purchase request import" title="Import Purchase Request Details" titleId="purchase-request-import-title" description="Paste spreadsheet cells or upload a CSV/TSV file, then map and validate columns." normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]" bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}>
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-darknavy">{notice}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <label className="font-medium">Upload CSV/TSV <input type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = ""; }} /></label>
          {fileName && <span>{fileName}</span>}
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => { setHasHeader(event.target.checked); setPreviewReady(false); }} /> First row contains headers</label>
          <button type="button" disabled={!rows.length || !hasHeader || isSuggesting} className="rounded border px-2 py-1 disabled:opacity-50" onClick={() => void suggestWithAssistant()}>{isSuggesting ? "Mapping…" : "AI mapping assistant"}</button>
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
        <textarea aria-label="Paste purchase request detail rows" className="min-h-28 w-full rounded border p-2 font-mono" placeholder="Paste Item Name or Code, Qty, Unit Cost, and optional details" value={text} onChange={(event) => { parse(event.target.value); setFileName(""); }} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{purchaseRequestImportFields.map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.label}<select className="rounded border p-1.5" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setPreviewReady(false); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {previewReady && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Detail matching and preview</h3><span>{errors.length} needs review · {ready.length} ready · {excluded.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-full border-collapse text-left"><thead className="sticky top-0 bg-slate-100"><tr>{["Row", "Uploaded detail", "Matched item or service", "Qty", "Unit Cost", "Validation", "Action"].map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr></thead><tbody>{preview.map((entry) => <tr key={entry.row} className={entry.error && entry.error !== "Removed by user" ? "bg-red-50" : ""}>
            <td className="border-b px-2 py-1.5">{entry.row}</td><td className="border-b px-2 py-1.5">{entry.source || "—"}</td>
            <td className="border-b px-2 py-1.5">{entry.candidates.length > 1 || entry.error === "Confirm a matching item or service." ? <select aria-label={`Confirm detail match for row ${entry.row}`} className="min-w-44 rounded border bg-white p-1" value={confirmed[entry.row] ?? ""} onChange={(event) => setConfirmed((current) => ({ ...current, [entry.row]: event.target.value }))}><option value="">Choose a match</option>{entry.candidates.map((candidate) => <option key={`${candidate.kind}:${candidate.id}`} value={`${candidate.kind}:${candidate.id}`}>{candidate.kind === "item" ? "Item" : "Service"} · {candidate.name}</option>)}</select> : entry.candidates[0]?.name ?? "—"}</td>
            <td className="border-b px-2 py-1.5">{entry.item?.quantity ?? "—"}</td><td className="border-b px-2 py-1.5">{entry.item?.cost ?? "—"}</td><td className="border-b px-2 py-1.5">{entry.error || "Ready"}</td><td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => setExcluded((current) => current.includes(entry.row) ? current.filter((number) => number !== entry.row) : [...current, entry.row])}>{excluded.includes(entry.row) ? "Restore" : "Remove"}</button></td>
          </tr>)}</tbody></table></div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => setPreviewReady(true)}>Validate and preview</button><button type="button" disabled={!previewReady || errors.length > 0 || !ready.length} className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={() => { onImport(ready); setOpen(false); }}>Import details</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
