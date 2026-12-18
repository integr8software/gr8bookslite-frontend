export type VoucherImportTypeOption = {
  id: string;
  disbursementTypeName: string;
  accountCode?: string;
};

function key(value: string) {
  return value.normalize("NFKC").replace(/\u00a0/g, " ").replace(/[\p{P}\p{S}]+/gu, " ").trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function editDistance(left: string, right: string) {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let index = 1; index <= left.length; index += 1) {
    let diagonal = previous[0];
    previous[0] = index;
    for (let offset = 1; offset <= right.length; offset += 1) {
      const above = previous[offset];
      previous[offset] = Math.min(previous[offset] + 1, previous[offset - 1] + 1, diagonal + (left[index - 1] === right[offset - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[right.length];
}

const genericWords = new Set(["account", "accounts", "category", "cost", "disbursement", "expense", "expenses", "type"]);

function wordScore(input: string, candidate: string): number {
  if (input === candidate) return 3;
  if (input.length >= 3 && candidate.startsWith(input)) return 2;
  if (input.length >= 4 && candidate.length >= 4 && editDistance(input, candidate) <= (input.length >= 8 ? 2 : 1)) return 1;
  return 0;
}

function suggestionScore(value: string, option: VoucherImportTypeOption) {
  const name = key(option.disbursementTypeName);
  const code = key(option.accountCode ?? "");
  const tokens = value.split(" ").filter(Boolean);
  if (tokens.length === 1 && genericWords.has(tokens[0])) return 0;
  const nameTokens = name.split(" ").filter(Boolean);
  if (value.length >= 3 && code.startsWith(value)) return 95;
  if (value.length >= 4 && code.length >= 4 && editDistance(value, code.slice(0, value.length)) <= 1) return 85;

  const sequences = nameTokens.flatMap((_, start) => {
    if (start + tokens.length > nameTokens.length) return [];
    const scores = tokens.map((token, offset) => wordScore(token, nameTokens[start + offset]));
    return scores.every(Boolean) ? [scores] : [];
  });
  if (sequences.length) {
    const strongest = Math.max(...sequences.map((scores) => scores.reduce((total, score) => total + score, 0)));
    const exactWords = strongest === tokens.length * 3;
    return (exactWords ? 80 : 70) + Math.min(strongest, 12);
  }

  if (value.length >= 6 && name.length >= 6 && editDistance(value, name.slice(0, value.length)) <= 1) return 65;
  const distinctive = tokens.filter((token) => token.length >= 5 && !genericWords.has(token));
  return distinctive.some((token) => nameTokens.includes(token)) ? 40 : 0;
}

export function matchVoucherImportType<T extends VoucherImportTypeOption>(
  uploaded: string,
  options: T[],
  confirmedId = "",
) {
  const input = key(uploaded);
  const exact = input ? options.filter((option) => [option.id, option.disbursementTypeName, option.accountCode ?? ""].some((value) => key(value) === input)) : [];
  if (exact.length === 1) return { match: exact[0], suggestions: [] as T[], exact: true };

  const shortened = input && exact.length === 0 && input.split(" ").length >= 2
    ? options.filter((option) => key(option.disbursementTypeName).startsWith(input))
    : [];
  if (shortened.length === 1) return { match: shortened[0], suggestions: [] as T[], exact: false };

  const relatedOptions = input && exact.length === 0 ? options.map((option, index) => ({ option, index, score: suggestionScore(input, option) }))
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map(({ option }) => option) : [];
  const suggestions = exact.length ? exact : relatedOptions.length ? relatedOptions : options;
  const match = suggestions.find((option) => option.id === confirmedId);
  return { match, suggestions, exact: false };
}
