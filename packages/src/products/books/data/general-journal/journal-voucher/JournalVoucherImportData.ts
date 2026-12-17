import type { JournalVoucherMaintenanceType } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type JournalVoucherImportField = "account" | "party" | "amount" | "particulars";
export const JournalVoucherImportFields: Array<{ id: JournalVoucherImportField; label: string; aliases: string[] }> = [
  { id: "account", label: "Disbursement Type", aliases: ["disbursement type", "disb type", "disburse type", "disbursement category", "expense category", "expense type", "cost type", "charge type", "disbursement", "disb", "exp type", "type", "category", "account title"] },
  { id: "party", label: "Party Name", aliases: ["party name", "party nm", "pty name", "customer name", "client name", "employee name", "full name", "contact name", "party", "name", "supplier name", "supplier", "vendor name", "vendor", "payee name", "payee", "party code"] },
  { id: "amount", label: "Gross Amount", aliases: ["gross amount", "gross amt", "total amount", "line amount", "amount paid", "amount", "amt", "debit", "value"] },
  { id: "particulars", label: "Particulars", aliases: ["particulars", "particular", "partic", "description", "desc", "details", "detail", "narration", "purpose", "note", "memo", "remarks"] },
];

export const journalVoucherImportKey = (value: string) => value.normalize("NFKC").replace(/[.,\u00a0]/g, " ").trim().replace(/\s+/g, " ").toLocaleLowerCase();

function editDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let index = 1; index <= left.length; index++) {
    let diagonal = previous[0];
    previous[0] = index;
    for (let offset = 1; offset <= right.length; offset++) {
      const above = previous[offset];
      previous[offset] = Math.min(previous[offset] + 1, previous[offset - 1] + 1, diagonal + (left[index - 1] === right[offset - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[right.length];
}

export function isExactJournalVoucherAccountMatch(value: string, account: JournalVoucherMaintenanceType) {
  const key = journalVoucherImportKey(value);
  return account.source === "DISBURSEMENT" && Boolean(key) && journalVoucherImportKey(account.name) === key;
}

export function isExactJournalVoucherPartyMatch(value: string, party: AppAdvancedDropdownOption) {
  const key = journalVoucherImportKey(value);
  return Boolean(key) && [party.name, party.label ?? "", party.value].some((part) => journalVoucherImportKey(part) === key);
}

function headerMatchScore(header: string, alias: string) {
  const input = journalVoucherImportKey(header).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const candidate = journalVoucherImportKey(alias).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  if (!input || !candidate) return 0;
  if (input === candidate || input.replace(/ /g, "") === candidate.replace(/ /g, "")) return 100;
  const words = input.split(" ");
  const aliasWords = candidate.split(" ");
  if (words.length === aliasWords.length && words.every((word, index) => word.length >= 2 && aliasWords[index].startsWith(word))) return 80;
  if (aliasWords.length > 1 && words.some((_, start) => aliasWords.every((word, offset) => words[start + offset] === word))) return 65;
  if ((candidate === "amount" || candidate === "amt") && words.includes(candidate)) return 60;
  if (words.length === aliasWords.length && words.every((word, index) => word.length >= 3 && aliasWords[index].length >= 3 && editDistance(word, aliasWords[index]) <= 1)) return 55;
  if (candidate.length >= 6 && input.length >= 5 && editDistance(input, candidate) <= 1) return 50;
  return 0;
}

export function suggestJournalVoucherImportMapping(headers: string[]): Record<JournalVoucherImportField, number> {
  const mapping = { account: -1, party: -1, amount: -1, particulars: -1 };
  const used = new Set<number>();
  for (const field of JournalVoucherImportFields) {
    const ranked = headers.map((header, index) => ({ index, score: Math.max(...field.aliases.map((alias) => headerMatchScore(header, alias))) }))
      .filter(({ index, score }) => score > 0 && !used.has(index))
      .sort((left, right) => right.score - left.score || left.index - right.index);
    if (ranked[0]) { mapping[field.id] = ranked[0].index; used.add(ranked[0].index); }
  }
  return mapping;
}

export function matchJournalVoucherImportAccount(value: string, accounts: JournalVoucherMaintenanceType[]) {
  const key = journalVoucherImportKey(value);
  if (!key) return [];
  const disbursementTypes = accounts.filter((account) => account.source === "DISBURSEMENT");
  const exact = disbursementTypes.filter((account) => isExactJournalVoucherAccountMatch(value, account));
  if (exact.length) return exact;
  return disbursementTypes.filter((account) => {
    const candidate = journalVoucherImportKey(account.name);
    const inputTokens = key.split(" ");
    const candidateTokens = candidate.split(" ");
    return candidate && (candidate.includes(key) || key.includes(candidate) || inputTokens.some((token) => token.length >= 5 && candidateTokens.includes(token)) || (key.length >= 6 && (editDistance(key, candidate) <= 1 || editDistance(key, candidate.slice(0, key.length)) <= 1)));
  }).slice(0, 10);
}

export function matchJournalVoucherImportParty(value: string, parties: AppAdvancedDropdownOption[]) {
  const key = journalVoucherImportKey(value);
  if (!key) return [];
  const exact = parties.filter((party) => isExactJournalVoucherPartyMatch(value, party));
  if (exact.length) return exact;
  return parties.filter((party) => {
    const candidate = journalVoucherImportKey(party.name);
    return candidate.includes(key) || key.includes(candidate) || (key.length >= 6 && (editDistance(key, candidate) <= 1 || editDistance(key, candidate.slice(0, key.length)) <= 1));
  }).slice(0, 10);
}

export function mergeJournalVoucherImportPartyOptions(parties: AppAdvancedDropdownOption[]) {
  const unique = new Map<string, AppAdvancedDropdownOption>();
  const codedNames = new Set<string>();
  for (const party of parties) {
    const normalizedName = journalVoucherImportKey(party.name);
    const nameKey = `name:${normalizedName}`;
    const codeKey = party.label ? `code:${journalVoucherImportKey(party.label)}` : nameKey;
    if (party.label) { unique.delete(nameKey); codedNames.add(normalizedName); }
    else if (codedNames.has(normalizedName)) continue;
    unique.set(codeKey, party);
  }
  return [...unique.values()];
}

export function parseJournalVoucherImportAmount(value: string) {
  const normalized = value.trim().replace(/[₱,\s]/g, "");
  if (!normalized) return NaN;
  const amount = Number(normalized.startsWith("(") && normalized.endsWith(")") ? `-${normalized.slice(1, -1)}` : normalized);
  return Number.isFinite(amount) ? amount : NaN;
}

export function parseJournalVoucherDelimitedRows(text: string): string[][] {
  const delimiter = text.split(/\r?\n/, 1)[0]?.includes("\t") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { cell += '"'; index++; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}
