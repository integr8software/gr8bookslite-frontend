"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import {
  applyColumnChoices,
  parseColumnChoices,
  recordColumnChoices,
} from "@gr8books/frontend/products/books/data/module-data-entry/DataEntryColumnVisibilityData";

type VisibleColumnsUpdate<TColumnId extends string> = Iterable<TColumnId> | ((currentIds: TColumnId[]) => Iterable<TColumnId>);

const StorageKeyPrefix = "gr8booksneo:data-entry-columns:";
const listeners = new Set<() => void>();
// Holds choices for this page visit when the browser refuses to store them.
const unsavedChoices = new Map<string, string>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readChoices(key: string) {
  try {
    return unsavedChoices.get(key) ?? window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeChoices(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    unsavedChoices.delete(key);
  } catch {
    unsavedChoices.set(key, value);
  }
  listeners.forEach((listener) => listener());
}

/**
 * Remembers which data entry columns the user shows or hides, so Add, Edit and View of a module match.
 * Returns the visible column ids, a `useState`-style setter, and a reset to the defaults.
 */
export function usePersistedColumnVisibility<TColumnId extends string>(tableKey: string, defaultVisibleColumnIds: Iterable<TColumnId>) {
  const storageKey = `${StorageKeyPrefix}${tableKey}`;
  const raw = useSyncExternalStore(
    subscribe,
    () => readChoices(storageKey),
    () => null,
  );
  // Callers may build the defaults on each render; compare them by content.
  const defaultsKey = [...defaultVisibleColumnIds].join("|");
  const defaultIds = useMemo(() => (defaultsKey ? defaultsKey.split("|") : []) as TColumnId[], [defaultsKey]);
  const visibleColumnIds = useMemo(() => applyColumnChoices(defaultIds, parseColumnChoices(raw)), [defaultIds, raw]);

  const setVisibleColumnIds = useCallback(
    (update: VisibleColumnsUpdate<TColumnId>) => {
      const choices = parseColumnChoices(readChoices(storageKey));
      const currentIds = applyColumnChoices(defaultIds, choices);
      const nextChoices = recordColumnChoices(choices, currentIds, typeof update === "function" ? update(currentIds) : update);
      if (nextChoices !== choices) writeChoices(storageKey, JSON.stringify(nextChoices));
    },
    [defaultIds, storageKey],
  );
  const resetVisibleColumnIds = useCallback(() => writeChoices(storageKey, "{}"), [storageKey]);

  return [visibleColumnIds, setVisibleColumnIds, resetVisibleColumnIds] as const;
}

/** Stays true once the flag was true, so a column does not disappear while its last value is being cleared. */
export function useStickyFlag(flag: boolean) {
  const [wasTrue, setWasTrue] = useState(flag);
  if (flag && !wasTrue) setWasTrue(true);
  return flag || wasTrue;
}
