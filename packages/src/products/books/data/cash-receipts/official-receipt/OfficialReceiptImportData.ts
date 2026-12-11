export type OfficialReceiptImportField = "collectionType" | "party" | "amount" | "particulars" | "reference" | "responsibilityCenter";

function editDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let index = 1; index <= left.length; index++) {
    let diagonal = previous[0]; previous[0] = index;
    for (let offset = 1; offset <= right.length; offset++) {
      const above = previous[offset];
      previous[offset] = Math.min(previous[offset] + 1, previous[offset - 1] + 1, diagonal + (left[index - 1] === right[offset - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[right.length];
}

function scoreVoucherImportHeader(header: string, alias: string) {
  const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
  const input = normalize(header); const candidate = normalize(alias);
  if (!input || !candidate) return 0;
  if (input === candidate || input.replace(/ /g, "") === candidate.replace(/ /g, "")) return 100;
  const words = input.split(" "); const aliasWords = candidate.split(" ");
  if (words.length === aliasWords.length && words.every((word, index) => word.length >= 2 && aliasWords[index].startsWith(word))) return 80;
  if (aliasWords.length > 1 && words.some((_, start) => aliasWords.every((word, offset) => words[start + offset] === word))) return 65;
  if ((candidate === "amount" || candidate === "amt") && words.includes(candidate)) return 60;
  if (words.length === aliasWords.length && words.every((word, index) => word.length >= 3 && aliasWords[index].length >= 3 && editDistance(word, aliasWords[index]) <= 1)) return 55;
  if (candidate.length >= 6 && input.length >= 5 && editDistance(input, candidate) <= 1) return 50;
  return 0;
}

export const OfficialReceiptImportFields: Array<{ id: OfficialReceiptImportField; label: string; aliases: string[] }> = [
  { id: "collectionType", label: "Collection Type", aliases: ["collection type", "collection category", "receipt type", "receipt category", "collection", "coll type", "coll", "type", "category"] },
  { id: "party", label: "Party Name", aliases: ["party name", "party nm", "pty name", "customer name", "client name", "payer name", "payor name", "full name", "party", "name", "customer", "client", "party code"] },
  { id: "amount", label: "Gross Receipt", aliases: ["gross receipt", "gross amount", "gross amt", "receipt amount", "received amount", "total received", "total amount", "amount", "amt", "value"] },
  { id: "particulars", label: "Particulars", aliases: ["particulars", "particular", "partic", "description", "desc", "details", "narration", "purpose", "note", "memo", "remarks"] },
  { id: "reference", label: "Reference No", aliases: ["reference", "reference no", "ref no", "ref", "invoice no", "invoice", "document no"] },
  { id: "responsibilityCenter", label: "Responsibility Center", aliases: ["responsibility center", "responsibility centre", "resp center", "resp ctr", "cost center", "cost centre", "center", "centre", "rc code"] },
];

export const officialReceiptImportKey = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

export function suggestOfficialReceiptImportMapping(headers: string[]): Record<OfficialReceiptImportField, number> {
  const mapping: Record<OfficialReceiptImportField, number> = { collectionType: -1, party: -1, amount: -1, particulars: -1, reference: -1, responsibilityCenter: -1 };
  const used = new Set<number>();
  for (const field of OfficialReceiptImportFields) {
    const ranked = headers.map((header, index) => ({ index, score: Math.max(...field.aliases.map((alias) => scoreVoucherImportHeader(header, alias))) }))
      .filter(({ index, score }) => score > 0 && !used.has(index))
      .sort((left, right) => right.score - left.score || left.index - right.index);
    if (ranked[0]) { mapping[field.id] = ranked[0].index; used.add(ranked[0].index); }
  }
  return mapping;
}

type Lookup = { name: string; value: string; label?: string };

export function matchOfficialReceiptImportValue<T extends Lookup>(value: string, options: T[]): T[] {
  const key = officialReceiptImportKey(value);
  if (!key) return [];
  const exact = options.filter((option) => [option.name, option.value, option.label ?? ""].some((part) => officialReceiptImportKey(part) === key));
  if (exact.length) return exact;
  const shortened = options.filter((option) => [option.name, option.value, option.label ?? ""].some((part) => {
    const candidate = officialReceiptImportKey(part);
    return key.length >= 3 && candidate && (candidate.startsWith(key) || candidate.includes(key));
  }));
  if (shortened.length) return shortened.slice(0, 10);
  return options.filter((option) => [option.name, option.value, option.label ?? ""].some((part) => scoreVoucherImportHeader(value, part) >= 50)).slice(0, 10);
}

export function parseOfficialReceiptImportAmount(value: string): number {
  const text = value.trim().replace(/[₱,\s]/g, "");
  const amount = Number(text.startsWith("(") && text.endsWith(")") ? `-${text.slice(1, -1)}` : text);
  return text && Number.isFinite(amount) ? amount : NaN;
}

export function parseOfficialReceiptDelimitedRows(text: string): string[][] {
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
