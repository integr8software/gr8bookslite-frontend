"use client";

import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { createBlankOfficialReceiptLineEntry } from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import { OfficialReceiptImportFields, matchOfficialReceiptImportValue, officialReceiptImportKey, parseOfficialReceiptDelimitedRows, parseOfficialReceiptImportAmount, suggestOfficialReceiptImportMapping, type OfficialReceiptImportField } from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptImportData";
import { chooseVoucherImportParty, getVoucherImportPartyIssue, resolveVoucherImportFormParty } from "@gr8books/frontend/products/books/data/transactions/imports/VoucherImportPartyData";
import { fetchPartyLookupOptions } from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import type { OfficialReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import type { CollectionTypeLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeLookupTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";

type Option = { name: string; value: string; label?: string };
type PreviewRow = {
  row: number;
  uploaded: Record<OfficialReceiptImportField, string>;
  collection?: CollectionTypeLookupOption;
  party?: AppAdvancedDropdownOption;
  partyFromForm: boolean;
  center?: AppAdvancedDropdownOption;
  collectionChoices: CollectionTypeLookupOption[];
  partyChoices: AppAdvancedDropdownOption[];
  centerChoices: AppAdvancedDropdownOption[];
  status: string;
};
type SavedMapping = { id: string; name: string; columns: Array<{ header: string; field: OfficialReceiptImportField }>; rows: string[][]; hasHeader: boolean };
type Choices = Record<number, Partial<Record<"collectionType" | "party" | "responsibilityCenter", string>>>;
type Props = {
  receiptCode?: "OR" | "CR" | "AR" | "PVR";
  receiptLabel?: string;
  isReadonly: boolean;
  collectionTypes: CollectionTypeLookupOption[];
  parties: AppAdvancedDropdownOption[];
  responsibilityCenters: AppAdvancedDropdownOption[];
  formPartyCode: string;
  formPartyName: string;
  createLineEntry?: (overrides: Partial<OfficialReceiptLineEntry>) => OfficialReceiptLineEntry;
  onImport: (rows: OfficialReceiptLineEntry[]) => void;
};
const emptyMapping = (): Record<OfficialReceiptImportField, number> => ({ collectionType: -1, party: -1, amount: -1, particulars: -1, reference: -1, responsibilityCenter: -1 });

function optionLabel(option: Option) { return option.label && option.label !== option.name ? `${option.name} (${option.label})` : option.name; }

export function OfficialReceiptDetailImportPanel({ receiptCode = "OR", receiptLabel = "Official Receipt", isReadonly, collectionTypes, parties, responsibilityCenters, formPartyCode, formPartyName, createLineEntry = createBlankOfficialReceiptLineEntry, onImport }: Props) {
  const storageKey = `gr8books:${receiptLabel.toLowerCase().replaceAll(" ", "-")}-import-mappings`;
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<string[][]>([]);
  const [text, setText] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  const [mapping, setMapping] = useState<Record<OfficialReceiptImportField, number>>(emptyMapping);
  const [choices, setChoices] = useState<Choices>({});
  const [excluded, setExcluded] = useState<number[]>([]);
  const [preview, setPreview] = useState<PreviewRow[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [savedMappings, setSavedMappings] = useState<SavedMapping[]>([]);
  const [mappingName, setMappingName] = useState("");
  const [selectedMappingId, setSelectedMappingId] = useState("");
  const partyLookupCache = useRef(new Map<string, AppAdvancedDropdownOption[]>());

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(saved)) setSavedMappings(saved as SavedMapping[]);
    } catch { setSavedMappings([]); }
  }, [storageKey]);

  useEffect(() => { setPreview(null); }, [formPartyCode, formPartyName]);

  const loadRows = (nextRows: string[][], sourceText = "") => {
    setRows(nextRows); setText(sourceText);
    setMapping(suggestOfficialReceiptImportMapping(nextRows[0] ?? []));
    setHasHeader(nextRows.length > 0);
    setChoices({}); setExcluded([]); setPreview(null); setError(""); setNotice("");
  };

  const upload = async (file: File) => {
    try {
      if (/\.xlsx$/i.test(file.name)) {
        const ExcelJS = await import("exceljs");
        const workbook = new ExcelJS.default.Workbook();
        await workbook.xlsx.load(await file.arrayBuffer());
        const sheet = workbook.worksheets[0];
        if (!sheet) throw new Error("No worksheet");
        const imported: string[][] = [];
        sheet.eachRow((row) => {
          const cells = Array.from({ length: sheet.columnCount }, (_, index) => row.getCell(index + 1).text.trim());
          if (cells.some(Boolean)) imported.push(cells);
        });
        loadRows(imported);
      } else loadRows(parseOfficialReceiptDelimitedRows(await file.text()));
    } catch { setError("Could not read the file. Upload an XLSX, CSV, or TSV file."); }
  };

  const buildPreview = async (nextChoices = choices, removed = excluded, sourceRows = rows, columnMapping = mapping, includesHeader = hasHeader) => {
    if (columnMapping.collectionType < 0 || columnMapping.amount < 0) {
      setError("Map Collection Type and Gross Receipt before previewing."); setPreview(null); return;
    }
    const data = sourceRows.slice(includesHeader ? 1 : 0);
    const get = (cells: string[], field: OfficialReceiptImportField) => columnMapping[field] < 0 ? "" : (cells[columnMapping[field]] ?? "").trim();
    const missing = [...new Set(data.map((cells) => get(cells, "party")).filter((name) =>
      name && !matchOfficialReceiptImportValue(name, parties).some((party) =>
        [party.name, party.value, party.label ?? ""].some((part) => officialReceiptImportKey(part) === officialReceiptImportKey(name)),
      ),
    ))];
    await Promise.all(missing.map(async (name) => {
      const key = officialReceiptImportKey(name);
      if (partyLookupCache.current.has(key)) return;
      try { partyLookupCache.current.set(key, await fetchPartyLookupOptions({ detail: "complete", search: name })); }
      catch { partyLookupCache.current.set(key, []); }
    }));
    const partyPool = [...new Map([...parties, ...[...partyLookupCache.current.values()].flat()].map((party) => [party.value, party])).values()];
    const formParty = resolveVoucherImportFormParty(formPartyCode, formPartyName, partyPool);
    const next: PreviewRow[] = data.map((cells, index) => {
      const row = index + (includesHeader ? 2 : 1);
      const uploaded = Object.fromEntries(OfficialReceiptImportFields.map(({ id }) => [id, get(cells, id)])) as Record<OfficialReceiptImportField, string>;
      const collectionMatches = matchOfficialReceiptImportValue(uploaded.collectionType, collectionTypes);
      const partyMatches = matchOfficialReceiptImportValue(uploaded.party, partyPool);
      const centerMatches = matchOfficialReceiptImportValue(uploaded.responsibilityCenter, responsibilityCenters);
      const collectionChoices = collectionMatches.length ? collectionMatches : collectionTypes;
      const partyChoices = partyMatches.length ? partyMatches : partyPool;
      const centerChoices = centerMatches.length ? centerMatches : responsibilityCenters;
      const collection = collectionChoices.find((item) => item.id === nextChoices[row]?.collectionType) ?? (collectionMatches.length === 1 ? collectionMatches[0] : undefined);
      const party = chooseVoucherImportParty(uploaded.party, partyChoices.find((item) => item.value === nextChoices[row]?.party) ?? (partyMatches.length === 1 ? partyMatches[0] : undefined), formParty);
      const center = centerChoices.find((item) => item.value === nextChoices[row]?.responsibilityCenter) ?? (centerMatches.length === 1 ? centerMatches[0] : undefined);
      const amount = parseOfficialReceiptImportAmount(uploaded.amount);
      const issues = [
        !collection && (collectionMatches.length ? "Confirm Collection Type" : "Collection Type does not match maintenance"),
        getVoucherImportPartyIssue(uploaded.party, party, partyMatches.length) === "confirm" && "Confirm Party Name",
        getVoucherImportPartyIssue(uploaded.party, party, partyMatches.length) === "unmatched" && "Party Name does not match maintenance",
        uploaded.responsibilityCenter && !center && (centerMatches.length ? "Confirm Responsibility Center" : "Responsibility Center does not match maintenance"),
        (!Number.isFinite(amount) || amount <= 0) && "Enter a Gross Receipt greater than zero",
      ].filter(Boolean);
      return { row, uploaded, collection, party, partyFromForm: Boolean(party && formParty && party.value === formParty.value && !uploaded.party), center, collectionChoices, partyChoices, centerChoices, status: removed.includes(row) ? "Removed by user" : issues.join("; ") };
    });
    setPreview(next); setError(next.length ? "" : "Upload or paste at least one detail row.");
    setNotice("Review the validated details before importing.");
  };

  const suggestWithAssistant = async () => {
    if (!rows[0]?.length) return;
    setIsSuggesting(true); setHasHeader(true);
    const next = suggestOfficialReceiptImportMapping(rows[0]);
    try {
      const response = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: Array<"disbursementType" | "party" | "amount" | "particulars" | "reference" | "responsibilityCenter" | null> }>(
        "/cash-disbursement/disbursement-voucher/import/analyze", { headers: rows[0], moduleCode: receiptCode },
      );
      const used = new Set(Object.values(next).filter((index) => index >= 0));
      response.data.mapping.forEach((field, index) => {
        const target = field === "disbursementType" ? "collectionType" : field;
        if (target && next[target] < 0 && !used.has(index)) { next[target] = index; used.add(index); }
      });
      setNotice(response.data.assistance === "ai" ? "AI assistant suggested column mappings. Review them before importing." : "Suggested mappings from known headers. Review them before importing.");
    } catch { setNotice("AI mapping is unavailable. Review the suggested columns or map them manually."); }
    finally { setMapping(next); setPreview(null); setIsSuggesting(false); }
  };

  const mappingFromSaved = (item: SavedMapping, headers: string[]) => {
    const next = emptyMapping();
    item.columns.forEach(({ header, field }) => {
      const index = headers.findIndex((cell) => officialReceiptImportKey(cell) === officialReceiptImportKey(header));
      if (index >= 0) next[field] = index;
    });
    return next;
  };
  const saveCurrentMapping = () => {
    const name = mappingName.trim();
    if (!name || !hasHeader || !rows[0]?.length) return;
    const columns = OfficialReceiptImportFields.flatMap(({ id }) => mapping[id] >= 0 && rows[0][mapping[id]] ? [{ header: rows[0][mapping[id]], field: id }] : []);
    if (!columns.length) { setError("Map at least one column before saving."); return; }
    const existing = savedMappings.find((item) => officialReceiptImportKey(item.name) === officialReceiptImportKey(name));
    const item: SavedMapping = { id: existing?.id ?? `mapping-${Date.now()}`, name, columns, rows, hasHeader };
    const next = existing ? savedMappings.map((saved) => saved.id === existing.id ? item : saved) : [...savedMappings, item];
    setSavedMappings(next); setSelectedMappingId(item.id); setError("");
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); setNotice(`Saved mapping “${name}” for reuse.`); }
    catch { setNotice("This browser could not save the mapping."); }
  };
  const applySavedMapping = () => {
    const item = savedMappings.find((saved) => saved.id === selectedMappingId);
    if (!item || !rows[0]?.length) return;
    setMapping(mappingFromSaved(item, rows[0])); setHasHeader(true); setPreview(null); setError("");
    setNotice(`Applied saved mapping “${item.name}”. Review the columns before importing.`);
  };
  const loadSavedData = async () => {
    const item = savedMappings.find((saved) => saved.id === selectedMappingId);
    if (!item?.rows.length) return;
    const nextMapping = mappingFromSaved(item, item.rows[0]);
    setRows(item.rows); setText(item.rows.map((row) => row.join("\t")).join("\n")); setMapping(nextMapping); setHasHeader(item.hasHeader);
    setChoices({}); setExcluded([]);
    await buildPreview({}, [], item.rows, nextMapping, item.hasHeader);
  };
  const importRows = () => {
    if (!preview) return;
    const selected = preview.filter((item) => item.status !== "Removed by user");
    if (!selected.length || selected.some((item) => item.status)) { setError("Resolve or remove rows that need review before importing."); return; }
    onImport(selected.map((item) => createLineEntry({
      collectionType: item.collection!.value,
      accountCode: item.collection!.accountCode ?? "",
      accountTitle: item.collection!.accountTitle ?? "",
      partyCode: item.party?.value ?? "",
      partyName: item.party?.name ?? "",
      customerName: item.party?.name ?? "",
      grossReceipt: parseOfficialReceiptImportAmount(item.uploaded.amount).toFixed(4),
      particulars: item.uploaded.particulars,
      referenceNo: item.uploaded.reference,
      responsibilityCenter: item.center?.value ?? "",
    })));
    setOpen(false);
  };

  if (isReadonly) return null;
  const choiceCell = (item: PreviewRow, field: "collectionType" | "party" | "responsibilityCenter") => {
    const uploaded = item.uploaded[field];
    const selected = field === "collectionType" ? item.collection : field === "party" ? item.party : item.center;
    const matches = field === "collectionType" ? item.collectionChoices : field === "party" ? item.partyChoices : item.centerChoices;
    if (field === "party" && item.partyFromForm && selected) return optionLabel(selected);
    if (!uploaded) return "—";
    if (selected && matches.length === 1) return optionLabel(selected);
    return <select aria-label={`Confirm ${field === "collectionType" ? "Collection Type" : field === "party" ? "Party Name" : "Responsibility Center"} for row ${item.row}`} className="min-w-44 rounded border bg-white p-1 text-xs" value={field === "collectionType" ? item.collection?.id ?? "" : selected?.value ?? ""} onChange={(event) => { const next = { ...choices, [item.row]: { ...choices[item.row], [field]: event.target.value } }; setChoices(next); void buildPreview(next); }}><option value="">Choose a match</option>{matches.map((option) => <option key={field === "collectionType" ? (option as CollectionTypeLookupOption).id : option.value} value={field === "collectionType" ? (option as CollectionTypeLookupOption).id : option.value}>{optionLabel(option)}</option>)}</select>;
  };
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import" onClick={() => setOpen(true)} />
    <ModuleResizableDialog isOpen={open} isBusy={isSuggesting} title={`Import ${receiptLabel} Details`} titleId={`${receiptCode.toLowerCase()}-receipt-detail-import-title`} closeLabel="Close import" description="Paste spreadsheet cells or upload a file, then map and validate columns." normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]" bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}>
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-emerald-700">{notice}</p>}
        {error && <p role="alert" className="text-coralpink">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <label className="font-medium">Upload XLSX/CSV/TSV <input type="file" accept=".xlsx,.csv,.tsv,.txt" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => { setHasHeader(event.target.checked); setPreview(null); setError(""); }} /> First row contains headers</label>
          <button type="button" disabled={!rows.length || isSuggesting} className="rounded border px-2 py-1 disabled:opacity-50" onClick={() => void suggestWithAssistant()}>{isSuggesting ? "Mapping…" : "AI mapping assistant"}</button>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
          <label className="grid min-w-48 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border bg-white px-2 py-1.5 text-xs" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Monthly receipts" /></label>
          <button type="button" disabled={!rows.length || !hasHeader || !mappingName.trim()} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={saveCurrentMapping}>Save mapping</button>
          {savedMappings.length > 0 && <><label className="grid min-w-48 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border bg-white px-2 py-1.5 text-xs" value={selectedMappingId} onChange={(event) => setSelectedMappingId(event.target.value)}><option value="">Choose a saved mapping</option>{savedMappings.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button type="button" disabled={!rows.length || !selectedMappingId} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={applySavedMapping}>Apply mapping to current upload</button><button type="button" disabled={!selectedMappingId || !savedMappings.find((item) => item.id === selectedMappingId)?.rows?.length} className="rounded bg-blue-700 px-3 py-1.5 text-white disabled:opacity-50" onClick={() => void loadSavedData()}>Load saved data to details</button></>}
        </div>
        <textarea aria-label={`Paste ${receiptLabel.toLowerCase()} detail rows`} className="min-h-28 w-full rounded border p-2 font-mono text-xs" placeholder="Paste copied spreadsheet rows here (tab-separated)" value={text} onChange={(event) => loadRows(parseOfficialReceiptDelimitedRows(event.target.value), event.target.value)} onPaste={(event) => { const pasted = event.clipboardData.getData("text"); if (pasted) { event.preventDefault(); loadRows(parseOfficialReceiptDelimitedRows(pasted), pasted); } }} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-3">{OfficialReceiptImportFields.map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.label}<select className="rounded border p-1.5 text-xs" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setPreview(null); setError(""); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {preview && <section className="grid gap-2" aria-label="Import preview"><div className="flex items-center justify-between"><h3 className="font-semibold">Collection, party, and responsibility center matching</h3><span className="text-slate-600">{preview.filter((item) => item.status && item.status !== "Removed by user").length} needs review · {preview.filter((item) => !item.status).length} ready · {excluded.length} removed</span></div><div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-full border-collapse text-left text-xs"><thead className="sticky top-0 bg-slate-100"><tr>{["Row", "Excel Collection Type", "Matched Collection Type", "Excel Party", "Matched Party", "Excel Responsibility Center", "Matched Responsibility Center", "Particulars", "Gross Receipt", "Reference", "Validation", "Action"].map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr></thead><tbody>{preview.map((item) => <tr key={item.row} className={item.status && item.status !== "Removed by user" ? "bg-red-50" : ""}><td className="border-b px-2 py-1.5">{item.row}</td><td className="border-b px-2 py-1.5">{item.uploaded.collectionType || "—"}</td><td className="border-b px-2 py-1.5">{choiceCell(item, "collectionType")}</td><td className="border-b px-2 py-1.5">{item.uploaded.party || "—"}</td><td className="border-b px-2 py-1.5">{choiceCell(item, "party")}</td><td className="border-b px-2 py-1.5">{item.uploaded.responsibilityCenter || "—"}</td><td className="border-b px-2 py-1.5">{choiceCell(item, "responsibilityCenter")}</td><td className="border-b px-2 py-1.5">{item.uploaded.particulars || "—"}</td><td className="border-b px-2 py-1.5">{item.uploaded.amount || "—"}</td><td className="border-b px-2 py-1.5">{item.uploaded.reference || "—"}</td><td className="max-w-80 border-b px-2 py-1.5">{item.status || "Ready"}</td><td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => { const next = excluded.includes(item.row) ? excluded.filter((row) => row !== item.row) : [...excluded, item.row]; setExcluded(next); void buildPreview(choices, next); }}>{excluded.includes(item.row) ? "Restore" : "Remove"}</button></td></tr>)}</tbody></table></div></section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length || isSuggesting} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => void buildPreview()}>Validate and preview</button><button type="button" disabled={!preview?.some((item) => !item.status) || preview.some((item) => item.status && item.status !== "Removed by user")} className="rounded bg-blue-700 px-3 py-1.5 font-semibold disabled:opacity-50" onClick={importRows}>Import details</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
