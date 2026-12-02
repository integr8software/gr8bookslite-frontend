"use client";

import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { JournalVoucherMaintenanceType, JournalVoucherSourceDetail } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { JournalVoucherImportFields, isExactJournalVoucherPartyMatch, journalVoucherImportKey, matchJournalVoucherImportAccount, matchJournalVoucherImportParty, mergeJournalVoucherImportPartyOptions, parseJournalVoucherDelimitedRows, parseJournalVoucherImportAmount, suggestJournalVoucherImportMapping, type JournalVoucherImportField } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherImportData";
import { fetchPartyLookupOptions } from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { getVoucherImportPartyIssue } from "@gr8books/frontend/products/books/data/transactions/imports/VoucherImportPartyData";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";

type ImportedDetail = Pick<JournalVoucherSourceDetail, "maintenanceTypeId" | "maintenanceTypeSource" | "maintenanceTypeName" | "accountCode" | "accountTitle" | "partyName" | "grossAmount" | "particulars"> & { partyRecord?: PartyLookupOption };
type Preview = { row: number; accountText: string; partyText: string; amountText: string; particulars: string; accounts: JournalVoucherMaintenanceType[]; parties: AppAdvancedDropdownOption[]; account?: JournalVoucherMaintenanceType; party?: AppAdvancedDropdownOption; error: string };
type SavedMapping = { id: string; name: string; columns: Array<{ header: string; field: JournalVoucherImportField }>; rows: string[][]; hasHeader: boolean };
const storageKey = "gr8books:journal-voucher-import-mappings";
const emptyMapping = (): Record<JournalVoucherImportField, number> => ({ account: -1, party: -1, amount: -1, particulars: -1 });

export function JournalVoucherDetailImportPanel({ isReadonly, maintenanceTypes, partyOptions, onImport }: { isReadonly: boolean; maintenanceTypes: JournalVoucherMaintenanceType[]; partyOptions: AppAdvancedDropdownOption[]; onImport: (details: ImportedDetail[]) => void }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<string[][]>([]);
  const [text, setText] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  const [mapping, setMapping] = useState<Record<JournalVoucherImportField, number>>(emptyMapping);
  const [accountChoices, setAccountChoices] = useState<Record<number, string>>({});
  const [partyChoices, setPartyChoices] = useState<Record<number, string>>({});
  const [excluded, setExcluded] = useState<number[]>([]);
  const [preview, setPreview] = useState<Preview[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [savedMappings, setSavedMappings] = useState<SavedMapping[]>([]);
  const [mappingName, setMappingName] = useState("");
  const [selectedMappingId, setSelectedMappingId] = useState("");
  const partyLookupCache = useRef(new Map<string, PartyLookupOption[]>());
  const disbursementTypes = maintenanceTypes.filter((type) => type.source === "DISBURSEMENT");

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]") as unknown;
      if (Array.isArray(stored)) setSavedMappings(stored as SavedMapping[]);
    } catch { setSavedMappings([]); }
  }, []);

  const loadRows = (nextRows: string[][], sourceText = "") => {
    setRows(nextRows);
    setText(sourceText);
    const suggested = suggestJournalVoucherImportMapping(nextRows[0] ?? []);
    setMapping(suggested);
    setHasHeader(Object.values(suggested).some((index) => index >= 0));
    setAccountChoices({}); setPartyChoices({}); setExcluded([]); setPreview(null); setError("");
    setNotice("");
  };

  const upload = async (file: File) => {
    try {
      if (/\.xlsx$/i.test(file.name)) {
        const ExcelJS = await import("exceljs");
        const workbook = new ExcelJS.default.Workbook();
        await workbook.xlsx.load(await file.arrayBuffer());
        const sheet = workbook.worksheets[0];
        if (!sheet) throw new Error("The workbook has no worksheet.");
        const imported: string[][] = [];
        sheet.eachRow((row) => {
          const cells = Array.from({ length: sheet.columnCount }, (_, index) => row.getCell(index + 1).text.trim());
          if (cells.some(Boolean)) imported.push(cells);
        });
        loadRows(imported);
      } else loadRows(parseJournalVoucherDelimitedRows(await file.text()));
    } catch { setError("Could not read the file. Upload an XLSX, CSV, or TSV file."); }
  };

  const buildPreview = async (
    choices = accountChoices, parties = partyChoices, removed = excluded,
    sourceRows = rows, columnMapping = mapping, includesHeader = hasHeader,
  ) => {
    if (columnMapping.account < 0 || columnMapping.amount < 0) { setError("Map Disbursement Type and Gross Amount before previewing."); setPreview(null); return; }
    const data = sourceRows.slice(includesHeader ? 1 : 0);
    const get = (cells: string[], field: JournalVoucherImportField) => columnMapping[field] < 0 ? "" : (cells[columnMapping[field]] ?? "").trim();
    const missing = [...new Set(data.map((cells) => get(cells, "party")).filter((name) => name && !matchJournalVoucherImportParty(name, partyOptions).some((party) => isExactJournalVoucherPartyMatch(name, party))))];
    await Promise.all(missing.map(async (name) => {
      const key = journalVoucherImportKey(name);
      if (partyLookupCache.current.has(key)) return;
      try { partyLookupCache.current.set(key, await fetchPartyLookupOptions({ detail: "complete", search: name })); }
      catch { partyLookupCache.current.set(key, []); }
    }));
    const partyPool = mergeJournalVoucherImportPartyOptions([...partyOptions, ...[...partyLookupCache.current.values()].flat()]);
    const next: Preview[] = data.map((cells, index) => {
      const row = index + (includesHeader ? 2 : 1);
      const accountText = get(cells, "account"); const partyText = get(cells, "party"); const amountText = get(cells, "amount"); const particulars = get(cells, "particulars");
      const accountMatches = matchJournalVoucherImportAccount(accountText, disbursementTypes);
      const accounts = accountMatches.length ? accountMatches : disbursementTypes;
      const partyMatches = matchJournalVoucherImportParty(partyText, partyPool);
      const partyCandidates = partyMatches.length ? partyMatches : partyPool;
      const account = accounts.find((item) => `${item.source}:${item.id}` === choices[row]) ?? (accountMatches.length === 1 ? accountMatches[0] : undefined);
      const party = partyCandidates.find((item) => item.value === parties[row]) ?? (partyMatches.length === 1 ? partyMatches[0] : undefined);
      const amount = parseJournalVoucherImportAmount(amountText);
      const partyIssue = getVoucherImportPartyIssue(partyText, party, partyMatches.length);
      const errors = [!account && (accountMatches.length ? "Confirm the suggested disbursement type match" : "Disbursement Type does not match maintenance"), partyIssue === "confirm" && "Confirm the suggested party match", partyIssue === "unmatched" && "Party does not match maintenance", (!Number.isFinite(amount) || amount === 0) && "Enter a nonzero amount"].filter(Boolean);
      return { row, accountText, partyText, amountText, particulars, accounts, parties: partyCandidates, account, party, error: removed.includes(row) ? "Removed by user" : errors.join("; ") };
    });
    setPreview(next);
    setError(next.length ? "" : "Upload or paste at least one detail row.");
    setNotice("Review the validated details before importing.");
  };

  const suggestWithAssistant = async () => {
    if (!rows[0]?.length) return;
    setHasHeader(true);
    setIsSuggesting(true);
    try {
      const response = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: Array<"disbursementType" | "party" | "particulars" | "amount" | null> }>(
        "/general-journal/journal-voucher/import/analyze", { headers: rows[0] },
      );
      const next = suggestJournalVoucherImportMapping(rows[0]);
      const used = new Set(Object.values(next).filter((index) => index >= 0));
      response.data.mapping.forEach((field, index) => {
        const target = field === "disbursementType" ? "account" : field;
        if (target && next[target] < 0 && !used.has(index)) { next[target] = index; used.add(index); }
      });
      setMapping(next);
      setPreview(null);
      setNotice(response.data.assistance === "ai" ? "AI assistant suggested column mappings. Review them before importing." : "Suggested mappings from known headers. Review them before importing.");
    } catch {
      setMapping(suggestJournalVoucherImportMapping(rows[0]));
      setPreview(null);
      setNotice("AI mapping is unavailable. Review the suggested columns or map them manually.");
    } finally { setIsSuggesting(false); }
  };

  const saveCurrentMapping = () => {
    const name = mappingName.trim();
    if (!name || !hasHeader || !rows[0]?.length) return;
    const columns = JournalVoucherImportFields.flatMap(({ id }) => mapping[id] >= 0 && rows[0][mapping[id]] ? [{ header: rows[0][mapping[id]], field: id }] : []);
    if (!columns.length) { setError("Map at least one column before saving."); return; }
    const existing = savedMappings.find((item) => journalVoucherImportKey(item.name) === journalVoucherImportKey(name));
    const item: SavedMapping = { id: existing?.id ?? `mapping-${Date.now()}`, name, columns, rows, hasHeader };
    const next = existing ? savedMappings.map((saved) => saved.id === existing.id ? item : saved) : [...savedMappings, item];
    setSavedMappings(next); setSelectedMappingId(item.id); setError("");
    try { window.localStorage.setItem(storageKey, JSON.stringify(next)); setNotice(`Saved mapping “${name}” for reuse.`); }
    catch { setNotice("This browser could not save the mapping."); }
  };

  const mappingFromSaved = (item: SavedMapping, headers: string[]) => {
    const next = emptyMapping();
    item.columns.forEach(({ header, field }) => {
      const index = headers.findIndex((value) => journalVoucherImportKey(value) === journalVoucherImportKey(header));
      if (index >= 0) next[field] = index;
    });
    return next;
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
    setAccountChoices({}); setPartyChoices({}); setExcluded([]);
    await buildPreview({}, {}, [], item.rows, nextMapping, item.hasHeader);
  };

  const importRows = () => {
    if (!preview) return;
    const selected = preview.filter((item) => item.error !== "Removed by user");
    if (!selected.length || selected.some((item) => item.error)) { setError("Resolve or remove rows that need review before importing."); return; }
    onImport(selected.map((item) => ({
      maintenanceTypeId: item.account!.id, maintenanceTypeSource: item.account!.source,
      maintenanceTypeName: item.account!.name, accountCode: item.account!.accountCode,
      accountTitle: item.account!.accountTitle, partyName: item.party?.name ?? "",
      grossAmount: parseJournalVoucherImportAmount(item.amountText), particulars: item.particulars,
      partyRecord: item.party && "partyId" in item.party ? item.party as PartyLookupOption : undefined,
    })));
    setOpen(false);
  };

  if (isReadonly) return null;
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import" onClick={() => setOpen(true)} />
    <ModuleResizableDialog
      isOpen={open} isBusy={isSuggesting} title="Import Journal Voucher Details"
      titleId="journal-voucher-detail-import-title" closeLabel="Close import"
      description="Paste spreadsheet cells or upload a file, then map and validate columns."
      normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]"
      bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}
    >
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-emerald-700">{notice}</p>}
        {error && <p role="alert" className="text-coralpink">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <label className="font-medium">Upload XLSX/CSV/TSV <input type="file" accept=".xlsx,.csv,.tsv,.txt" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => { setHasHeader(event.target.checked); setPreview(null); setError(""); }} /> First row contains headers</label>
          <button type="button" disabled={!rows.length || isSuggesting} className="rounded border px-2 py-1 disabled:opacity-50" onClick={() => void suggestWithAssistant()}>{isSuggesting ? "Mapping…" : "AI mapping assistant"}</button>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
          <label className="grid min-w-48 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border bg-white px-2 py-1.5 text-xs" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Monthly expense report" /></label>
          <button type="button" disabled={!rows.length || !hasHeader || !mappingName.trim()} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={saveCurrentMapping}>Save mapping</button>
          {savedMappings.length > 0 && <>
            <label className="grid min-w-48 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border bg-white px-2 py-1.5 text-xs" value={selectedMappingId} onChange={(event) => setSelectedMappingId(event.target.value)}><option value="">Choose a saved mapping</option>{savedMappings.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <button type="button" disabled={!rows.length || !selectedMappingId} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={applySavedMapping}>Apply mapping to current upload</button>
            <button type="button" disabled={!selectedMappingId || !savedMappings.find((item) => item.id === selectedMappingId)?.rows?.length} className="rounded bg-blue-700 px-3 py-1.5 text-white disabled:opacity-50" onClick={() => void loadSavedData()}>Load saved data to details</button>
          </>}
        </div>
        <textarea aria-label="Paste journal voucher detail rows" className="min-h-28 w-full rounded border p-2 font-mono text-xs" placeholder="Paste copied spreadsheet rows here (tab-separated)" value={text} onChange={(event) => loadRows(parseJournalVoucherDelimitedRows(event.target.value), event.target.value)} onPaste={(event) => { const pasted = event.clipboardData.getData("text"); if (pasted) { event.preventDefault(); loadRows(parseJournalVoucherDelimitedRows(pasted), pasted); } }} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{JournalVoucherImportFields.map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.label}<select className="rounded border p-1.5 text-xs" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setPreview(null); setError(""); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {preview && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Disbursement type and party matching preview</h3><span className="text-slate-600">{preview.filter((item) => item.error && item.error !== "Removed by user").length} needs review · {preview.filter((item) => !item.error).length} ready · {excluded.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-100"><tr>{["Row", "Uploaded Disbursement Type", "Matched Disbursement Type", "Excel Party", "Matched Party", "Particulars", "Amount", "Validation", "Action"].map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr></thead>
            <tbody>{preview.map((item) => <tr key={item.row} className={item.error && item.error !== "Removed by user" ? "bg-red-50" : ""}>
              <td className="border-b px-2 py-1.5">{item.row}</td><td className="border-b px-2 py-1.5">{item.accountText || "—"}</td>
              <td className="border-b px-2 py-1.5">{item.account && item.accounts.length === 1 ? item.account.name : <select aria-label={`Confirm disbursement type match for row ${item.row}`} className="min-w-52 rounded border bg-white p-1 text-xs" value={item.account ? `${item.account.source}:${item.account.id}` : ""} onChange={(event) => { const next = { ...accountChoices, [item.row]: event.target.value }; setAccountChoices(next); void buildPreview(next); }}><option value="">Choose a suggested disbursement type</option>{item.accounts.map((account) => <option key={`${account.source}:${account.id}`} value={`${account.source}:${account.id}`}>{account.name}</option>)}</select>}</td>
              <td className="border-b px-2 py-1.5">{item.partyText || "—"}</td>
              <td className="border-b px-2 py-1.5">{item.partyText ? item.party && item.parties.length === 1 ? item.party.name : <select aria-label={`Confirm party match for row ${item.row}`} className="min-w-44 rounded border bg-white p-1 text-xs" value={item.party?.value ?? ""} onChange={(event) => { const next = { ...partyChoices, [item.row]: event.target.value }; setPartyChoices(next); void buildPreview(accountChoices, next); }}><option value="">Choose a suggested party</option>{item.parties.map((party) => <option key={party.value} value={party.value}>{party.name} ({party.label || party.value})</option>)}</select> : "—"}</td>
              <td className="border-b px-2 py-1.5">{item.particulars || "—"}</td><td className="border-b px-2 py-1.5">{item.amountText || "—"}</td><td className="max-w-80 border-b px-2 py-1.5">{item.error || "Ready"}</td>
              <td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => { const next = excluded.includes(item.row) ? excluded.filter((row) => row !== item.row) : [...excluded, item.row]; setExcluded(next); void buildPreview(accountChoices, partyChoices, next); }}>{excluded.includes(item.row) ? "Restore" : "Remove"}</button></td>
            </tr>)}</tbody>
          </table></div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length || isSuggesting} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => void buildPreview()}>Validate and preview</button><button type="button" disabled={!preview?.some((item) => !item.error) || preview.some((item) => item.error && item.error !== "Removed by user")} className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={importRows}>Import details</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
