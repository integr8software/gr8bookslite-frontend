export type DocumentNumberInput = string | null | undefined;

type ParsedDocumentNumber = {
  formatted: string;
  prefix: string;
  number: number;
};

/** Builds comma-separated ranges from document numbers using numeric suffixes. */
export function generateDocumentRangeRemarks(documentNumbers: DocumentNumberInput[]): string {
  const uniqueDocuments = new Map<string, ParsedDocumentNumber>();

  for (const documentNumber of documentNumbers) {
    const parsed = parseDocumentNumber(documentNumber);
    if (!parsed) continue;

    const key = `${parsed.prefix}\u0000${parsed.number}`;
    if (!uniqueDocuments.has(key)) uniqueDocuments.set(key, parsed);
  }

  const documents = [...uniqueDocuments.values()].sort(
    (left, right) => left.number - right.number || left.prefix.localeCompare(right.prefix),
  );
  const ranges: string[] = [];

  for (let index = 0; index < documents.length; index += 1) {
    const start = documents[index];
    let end = start;

    while (index + 1 < documents.length && documents[index + 1].prefix === start.prefix && documents[index + 1].number === end.number + 1) {
      end = documents[++index];
    }

    ranges.push(start.number === end.number ? start.formatted : `${start.formatted} to ${end.formatted}`);
  }

  return ranges.join(", ");
}

function parseDocumentNumber(value: DocumentNumberInput): ParsedDocumentNumber | null {
  const formatted = value?.trim();
  if (!formatted) return null;

  const match = /^(.*?)(\d+)$/.exec(formatted);
  if (!match) return null;

  const number = Number(match[2]);
  return Number.isSafeInteger(number) ? { formatted, prefix: match[1], number } : null;
}
