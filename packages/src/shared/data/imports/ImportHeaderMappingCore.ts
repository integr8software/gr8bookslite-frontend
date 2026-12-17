export type ImportHeaderSource = {
  fileName: string;
  originalRows: string[][];
  hasHeader: boolean;
  headers: string[];
  mapping: (string | null)[];
};

const normalize = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const words = (value: string) => value.normalize("NFKC").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1 && !["of", "the", "for", "a"].includes(word));

function editDistance(left: string, right: string) {
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let index = 1; index <= left.length; index += 1) {
    const current = [index];
    for (let other = 1; other <= right.length; other += 1) {
      current[other] = Math.min(current[other - 1] + 1, previous[other] + 1, previous[other - 1] + (left[index - 1] === right[other - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[right.length];
}

function headerScore(header: string, field: string, aliases: ImportHeaderAliases) {
  const normalizedHeader = normalize(header);
  if (!normalizedHeader) return 0;
  const candidates = [field, ...(aliases[field] ?? [])];
  let best = 0;
  for (const [index, candidate] of candidates.entries()) {
    const normalizedCandidate = normalize(candidate);
    if (normalizedHeader === normalizedCandidate) return index === 0 ? 1000 : 900;
    if (normalizedCandidate.length >= 4 && (normalizedHeader.includes(normalizedCandidate) || normalizedCandidate.includes(normalizedHeader) && normalizedHeader.length >= 4)) {
      best = Math.max(best, 300 + Math.min(normalizedHeader.length, normalizedCandidate.length));
    }
    const headerWords = words(header);
    const candidateWords = words(candidate);
    if (headerWords.length && candidateWords.length) {
      const matched = candidateWords.filter((word) => headerWords.some((headerWord) => headerWord === word || (Math.min(word.length, headerWord.length) >= 4 && editDistance(headerWord, word) <= (Math.max(word.length, headerWord.length) >= 7 ? 2 : 1))));
      if (matched.length === candidateWords.length && matched.length >= 2) best = Math.max(best, 500 + matched.length * 10);
      else if (matched.length >= 2 && matched.length / candidateWords.length >= 0.66) best = Math.max(best, 200 + matched.length * 10);
    }
    if (Math.min(normalizedHeader.length, normalizedCandidate.length) >= 5 && editDistance(normalizedHeader, normalizedCandidate) <= (Math.max(normalizedHeader.length, normalizedCandidate.length) >= 8 ? 2 : 1)) {
      best = Math.max(best, 400);
    }
  }
  return best;
}

export type ImportHeaderAliases = Readonly<Record<string, readonly string[]>>;

export function suggestImportHeaderMapping(
  headers: string[],
  fields: readonly string[],
  aliases: ImportHeaderAliases = {},
): (string | null)[] {
  const candidates = headers
    .flatMap((header, headerIndex) =>
      fields.map((field) => {
        const score = headerScore(header, field, aliases);
        return { headerIndex, field, score };
      }),
    )
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => right.score - left.score);
  const mapping: (string | null)[] = headers.map(() => null);
  const used = new Set<string>();
  for (const candidate of candidates) {
    if (mapping[candidate.headerIndex] || used.has(candidate.field)) continue;
    mapping[candidate.headerIndex] = candidate.field;
    used.add(candidate.field);
  }
  return mapping;
}

export function createImportHeaderSource(
  fileName: string,
  rows: string[][],
  fields: readonly string[],
  aliases: ImportHeaderAliases = {},
): ImportHeaderSource {
  const originalRows = rows.filter((row) => row.some((cell) => cell?.trim()));
  if (!originalRows.length) throw new Error("No import rows were found.");
  const width = Math.max(...originalRows.map((row) => row.length));
  if (width > 100) throw new Error("The file has more than 100 columns.");
  const headers = Array.from({ length: width }, (_, index) => originalRows[0][index]?.trim() || `Column ${index + 1}`);
  return { fileName, originalRows, hasHeader: true, headers, mapping: suggestImportHeaderMapping(headers, fields, aliases) };
}

export function setImportSourceHeader(
  source: ImportHeaderSource,
  hasHeader: boolean,
  fields: readonly string[],
  aliases: ImportHeaderAliases = {},
): ImportHeaderSource {
  if (hasHeader) return createImportHeaderSource(source.fileName, source.originalRows, fields, aliases);
  const width = Math.max(...source.originalRows.map((row) => row.length));
  return {
    ...source,
    hasHeader: false,
    headers: Array.from({ length: width }, (_, index) => `Column ${index + 1}`),
    mapping: Array.from({ length: width }, (_, index) => fields[index] ?? null),
  };
}

const csvCell = (value: string) => `"${value.replaceAll('"', '""')}"`;

export function mapImportSourceToCsv(source: ImportHeaderSource, fields: readonly string[]): string {
  const mapped = source.mapping.filter((field): field is string => field !== null);
  if (!mapped.length) throw new Error("Map at least one column before validating the preview.");
  if (new Set(mapped).size !== mapped.length || mapped.some((field) => !fields.includes(field))) {
    throw new Error("Each destination field can be mapped only once.");
  }
  const dataRows = source.hasHeader ? source.originalRows.slice(1) : source.originalRows;
  if (!dataRows.length) throw new Error("No data rows were found.");
  return [
    fields.map(csvCell).join(","),
    ...dataRows.map((row) => fields.map((field) => csvCell(row[source.mapping.indexOf(field)] ?? "")).join(",")),
  ].join("\n");
}
