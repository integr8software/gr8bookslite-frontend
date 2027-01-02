export function normalizePartyImportCell(value: unknown): string {
  const text = String(value ?? "").trim();
  return /^null$/i.test(text) ? "" : text;
}

export function normalizePartyImportMobile(value: unknown): string {
  const text = normalizePartyImportCell(value);
  if (!text || text === "+63") return "";
  if (!/^\+?[\d\s().-]+$/.test(text)) return text;

  let digits = text.replace(/\D/g, "");
  if (text.startsWith("+") && !(digits.length === 12 && digits.startsWith("63"))) return text;
  if (digits.length === 12 && digits.startsWith("63")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("09")) {
    digits = digits.slice(1);
  } else if (digits.length !== 10 || !digits.startsWith("9")) {
    return text;
  }

  return `+63 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function normalizePartyImportTin(value: unknown): string {
  const imported = normalizePartyImportCell(value);
  // Spreadsheet exports can include thousands separators or a zero-only decimal part.
  const text = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.0+)?$/.test(imported)
    ? imported.replaceAll(",", "").replace(/\.0+$/, "")
    : imported;
  let digits = text.replace(/\D/g, "");
  if (digits.length < 7 || /^0+$/.test(digits)) return "";
  if (!/^[\d\s-]+$/.test(text)) return text;
  const separatedBranch = /^\d{3}[\s-]+\d{3}[\s-]+\d{3}[\s-]+(\d{1,4})$/.exec(text)?.[1];
  const compactBranch = /^\d{9}(\d{1,2}|0\d{3})$/.exec(text)?.[1];
  const branch = separatedBranch ?? compactBranch;
  if (branch && Number(branch) <= 999) {
    digits = digits.slice(0, 9) + String(Number(branch)).padStart(3, "0");
  }
  if (![9, 12, 14].includes(digits.length)) return text;

  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9), digits.slice(9)]
    .filter(Boolean)
    .join("-");
}
