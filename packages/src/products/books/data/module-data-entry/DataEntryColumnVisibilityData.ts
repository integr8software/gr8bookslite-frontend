/** Columns the user showed (`true`) or hid (`false`). Columns without a choice follow the table's defaults. */
export type DataEntryColumnChoices = Record<string, boolean>;

export function parseColumnChoices(raw: string | null): DataEntryColumnChoices {
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, boolean] => typeof entry[1] === "boolean"));
  } catch {
    return {};
  }
}

export function applyColumnChoices<TColumnId extends string>(defaultIds: readonly TColumnId[], choices: DataEntryColumnChoices): TColumnId[] {
  const shownIds = (Object.keys(choices) as TColumnId[]).filter((id) => choices[id] && !defaultIds.includes(id));
  return [...defaultIds.filter((id) => choices[id] !== false), ...shownIds];
}

/** Records only the columns that changed, so choices for columns this table is not showing are kept. */
export function recordColumnChoices(choices: DataEntryColumnChoices, currentIds: Iterable<string>, nextIds: Iterable<string>): DataEntryColumnChoices {
  const current = new Set(currentIds);
  const next = new Set(nextIds);
  const changes = [...new Set([...current, ...next])].filter((id) => current.has(id) !== next.has(id)).map((id) => [id, next.has(id)] as const);
  return changes.length ? { ...choices, ...Object.fromEntries(changes) } : choices;
}
