import type { ResponsibilityCenterClassification, ResponsibilityCenterTypeOption } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";

const ActiveLookupStatus = "ACTIVE" as const;
const tokenAliases: Record<string, string> = {
  br: "branch", cntr: "center", ctr: "center", dept: "department", div: "division",
  inv: "investment", prof: "profit", proj: "project", rev: "revenue", sec: "section",
};
const words = (value: string) => (value.toLowerCase().match(/[a-z0-9]+/g) ?? [])
  .filter((word) => !["responsibility", "type", "classification"].includes(word))
  .map((word) => tokenAliases[word] ?? word);
const key = (value: string) => words(value).join("");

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

function uniqueMatch<T>(value: string, items: T[], getNames: (item: T) => string[]) {
  const query = key(value);
  if (!query) return undefined;
  const matchTier = (matches: (item: T) => boolean) => items.filter(matches);
  const exact = matchTier((item) => getNames(item).some((name) => key(name) === query));
  if (exact.length) return exact.length === 1 ? exact[0] : undefined;
  const queryWords = words(value);
  const shortened = matchTier((item) => getNames(item).some((name) => {
    const nameWords = words(name);
    return queryWords.length > 0 && queryWords.every((queryWord) => queryWord.length >= 4 && nameWords.some((nameWord) => nameWord.startsWith(queryWord)));
  }));
  if (shortened.length) return shortened.length === 1 ? shortened[0] : undefined;
  if (query.length < 5) return undefined;
  const close = matchTier((item) => getNames(item).some((name) => {
    const candidate = key(name);
    return candidate.length >= 5 && editDistance(query, candidate) <= (Math.max(query.length, candidate.length) >= 8 ? 2 : 1);
  }));
  return close.length === 1 ? close[0] : undefined;
}

export function resolveResponsibilityCenterClassification(value: string, classifications: ResponsibilityCenterClassification[]) {
  return uniqueMatch(value, classifications.filter((classification) => classification.status === ActiveLookupStatus),
    (classification) => [classification.id, classification.name, classification.code]);
}

export function responsibilityCenterTypeDisplayName(type: ResponsibilityCenterTypeOption) {
  return type.name === "Project" ? "Section" : type.name === "Warehouse" ? "Unit" : type.name;
}

export function resolveResponsibilityCenterType(value: string, classificationId: string, types: ResponsibilityCenterTypeOption[]) {
  return uniqueMatch(value, types.filter((type) => type.status === ActiveLookupStatus && type.classificationId === classificationId),
    (type) => [type.id, type.name, type.codePrefix, responsibilityCenterTypeDisplayName(type)]);
}

export function getResponsibilityCenterImportTypeError(
  value: string,
  classification: ResponsibilityCenterClassification,
  classifications: ResponsibilityCenterClassification[],
  types: ResponsibilityCenterTypeOption[],
) {
  const otherType = uniqueMatch(value, types.filter((item) => item.status === ActiveLookupStatus),
    (item) => [item.id, item.name, item.codePrefix, responsibilityCenterTypeDisplayName(item)]);
  const otherClassification = classifications.find((item) => item.id === otherType?.classificationId);
  return otherClassification
    ? `${value} belongs to ${otherClassification.name}. Change Classification or choose a Type listed for ${classification.name}.`
    : `Type ${value} is not maintained for ${classification.name}. Choose a Type from the dropdown.`;
}
