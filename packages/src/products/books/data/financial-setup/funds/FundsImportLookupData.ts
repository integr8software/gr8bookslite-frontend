import type { FundImportOption } from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsImportTypes";

const normalize = (value: string) => value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const compact = (value: string) => normalize(value).replaceAll(" ", "");

export function formatFundImportOption(option: FundImportOption) {
  return option.code && option.code !== option.name ? `${option.code} - ${option.name}` : option.name;
}

function editDistance(left: string, right: string) {
  const distances = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i++) {
    let diagonal = distances[0];
    distances[0] = i;
    for (let j = 1; j <= right.length; j++) {
      const above = distances[j];
      distances[j] = Math.min(distances[j] + 1, distances[j - 1] + 1, diagonal + Number(left[i - 1] !== right[j - 1]));
      diagonal = above;
    }
  }
  return distances[right.length];
}

function closeWord(input: string, candidate: string) {
  return input === candidate || (input.length >= 3 && candidate.startsWith(input))
    || (Math.min(input.length, candidate.length) >= 4 && editDistance(input, candidate) <= 1);
}

export function matchFundImportOptions(value: string, options: FundImportOption[], allowClose = true): FundImportOption[] {
  const key = normalize(value);
  if (!key) return [];
  const combined = options.filter((option) => option.code && normalize(formatFundImportOption(option)) === key);
  if (combined.length) return combined;

  const literal = value.trim().toLowerCase();
  const literalMatches = options.filter((option) => [option.code, option.name].some((part) => part?.trim().toLowerCase() === literal));
  if (literalMatches.length) return literalMatches;

  const codeKey = compact(value);
  const exact = options.filter((option) => normalize(option.name) === key || (option.code && compact(option.code) === codeKey));
  if (exact.length || !allowClose) return exact;

  const words = key.split(" ");
  return options.filter((option) => {
    const code = compact(option.code ?? "");
    const name = normalize(option.name);
    const nameWords = name.split(" ");
    const closeCode = codeKey.length >= 3 && code.length >= 3 && (code.startsWith(codeKey)
      || (Math.min(codeKey.length, code.length) >= 5 && editDistance(codeKey, code) <= 1));
    const closeName = (key.length >= 3 && name.includes(key))
      || (name.length >= 5 && key.includes(name))
      || (words.length >= 2 && words.every((word) => nameWords.some((nameWord) => closeWord(word, nameWord))))
      || (key.length >= 4 && nameWords.some((nameWord) => closeWord(key, nameWord)));
    return closeCode || closeName;
  });
}
