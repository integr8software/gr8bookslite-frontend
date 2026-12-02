export type VoucherImportField = "disbursementType" | "party" | "particulars" | "amount" | "reference";

export const voucherImportFields: Array<{ id: VoucherImportField; label: string; aliases: string[] }> = [
  { id: "disbursementType", label: "Disbursement Type", aliases: ["disbursement type", "disb type", "disburse type", "disbursement category", "expense category", "expense type", "exp type", "cost type", "charge type", "disbursement", "disb", "type", "category", "account title"] },
  { id: "party", label: "Party", aliases: ["party name", "party nm", "pty name", "customer name", "client name", "employee name", "full name", "contact name", "party", "name", "supplier name", "supplier", "vendor name", "vendor", "payee name", "payee", "party code"] },
  { id: "amount", label: "Amount", aliases: ["gross amount", "gross amt", "total amount", "line amount", "amount paid", "amount", "amt", "debit", "value"] },
  { id: "particulars", label: "Particulars", aliases: ["particulars", "particular", "partic", "description", "desc", "details", "detail", "narration", "purpose", "note", "memo", "remarks"] },
  { id: "reference", label: "Reference", aliases: ["reference", "ref", "reference no", "ref no", "invoice", "invoice no", "document no"] },
];

export const accountVoucherImportFields: typeof voucherImportFields = [
  { id: "disbursementType", label: "Account Title", aliases: ["account title", "acct title", "account name", "acct name", "account code", "acct code", "account no", "account number", "expense type"] },
  voucherImportFields[2],
  voucherImportFields[3],
];

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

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

function scoreVoucherImportHeader(header: string, alias: string) {
  const input = normalize(header);
  const candidate = normalize(alias);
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

export function suggestVoucherImportMapping(headers: string[], accountMode = false): Record<VoucherImportField, number> {
  const mapping: Record<VoucherImportField, number> = { disbursementType: -1, party: -1, particulars: -1, amount: -1, reference: -1 };
  const used = new Set<number>();
  for (const field of accountMode ? accountVoucherImportFields : voucherImportFields) {
    const ranked = headers.map((header, index) => ({ index, value: Math.max(...field.aliases.map((alias) => scoreVoucherImportHeader(header, alias))) }))
      .filter(({ index, value }) => value > 0 && !used.has(index))
      .sort((left, right) => right.value - left.value || left.index - right.index);
    if (ranked[0]) { mapping[field.id] = ranked[0].index; used.add(ranked[0].index); }
  }
  return mapping;
}
