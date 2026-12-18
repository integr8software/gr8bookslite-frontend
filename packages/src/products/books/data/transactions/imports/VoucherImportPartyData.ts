export function getVoucherImportPartyIssue(value: string, selected: unknown, suggestionCount: number): "confirm" | "unmatched" | null {
  if (!value.trim() || selected) return null;
  return suggestionCount > 0 ? "confirm" : "unmatched";
}

export function chooseVoucherImportParty<T>(excelName: string, selected: T | undefined, formParty: T | undefined): T | undefined {
  if (selected) return selected;
  return !excelName.trim() ? formParty : undefined;
}

export function getVoucherImportPartyCandidates<T>(excelName: string, matches: T[], available: T[]): T[] {
  if (!excelName.trim()) return [];
  return matches.length ? matches : available;
}

type ImportParty = { name: string; value: string; label?: string };

export function resolveVoucherImportFormParty<T extends ImportParty>(code: string, name: string, options: T[]): T | (ImportParty & Partial<T>) | undefined {
  const partyCode = code.trim();
  const partyName = name.trim();
  if (!partyCode && !partyName) return undefined;
  const normalizedName = partyName.toLocaleLowerCase();
  return options.find((option) => partyCode && (option.value === partyCode || option.label === partyCode))
    ?? (!partyCode ? options.find((option) => partyName && option.name.trim().toLocaleLowerCase() === normalizedName) : undefined)
    ?? { name: partyName || partyCode, value: partyCode || partyName, label: partyCode || undefined } as ImportParty & Partial<T>;
}
