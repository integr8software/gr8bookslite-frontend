# Advanced Dropdown and Debounced Lookup Guide

This guide documents the shared `advanced-dropdown` controls and the `useDebounce` hook, with a generic `<module>` integration as the concrete example.

## Files

- `app/src/shared/ui/advanced-dropdown/AppAdvancedDropdown.tsx` is the base dropdown component.
- `app/src/shared/ui/advanced-dropdown/AppLookupDropdown.tsx` is a convenience wrapper for lookup options that need to return both a code/id and a display name.
- `app/src/shared/ui/advanced-dropdown/ChartAccountDropdown.tsx` adapts chart of account records into dropdown options.
- `app/src/shared/ui/advanced-dropdown/AppAdvancedDropdownParts.tsx` contains the option row, selected value, chips, and list/grid view toggle pieces.
- `app/src/shared/data/advanced-dropdown/AppAdvancedDropdownOptionData.ts` owns option sorting, flattening, deduplication, filtering, and initial selection.
- `app/src/shared/data/accounts/ChartAccountDropdownData.ts` maps chart accounts into dropdown options.
- `app/src/shared/ui/advanced-dropdown/AppAdvancedDropdownUi.ts` owns portal positioning, pointer handling, and option styling.
- `app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes.ts` owns the option and prop contracts.
- `app/src/shared/hooks/useDebounce.ts` delays propagating a fast-changing value.

## Option Contract

Every dropdown option must have:

```ts
type AppAdvancedDropdownOption = {
  name: string;
  value: string;
  label?: string;
  description?: string;
  selectedDetails?: string;
  children?: AppAdvancedDropdownOption[];
  disabled?: boolean;
  href?: string;
  showTooltip?: boolean;
  [key: string]: unknown;
};
```

The dropdown renders `name` as the primary text and `label` as the secondary text. For lookup options, the intended shape is:

- `value`: stable stored code/id used by the form.
- `name`: display name shown to the user.
- `label`: code shown as supporting text.
- `selectedDetails`: optional supporting text shown beside the selected value when `showSelectedDetails` is enabled.
- extra metadata: tax defaults, account ids, source ids, and similar data can stay on the option object because the type allows additional fields.

Do not change the shared dropdown to reinterpret `<module>`-specific fields. Normalize `<module>` data into `name`, `value`, and `label` before passing options to the component.

## AppAdvancedDropdown Behavior

`AppAdvancedDropdown` is a controlled component. The parent owns `value` and receives updates through `onChange`.

Key behavior:

- Supports single and multiple selection through `selectionMode`.
- Supports local search when `isSearchable` is enabled.
- Filters locally against `name`, `label`, `description`, and `value`.
- Sorts options by `name`, then `label`, then `value`.
- Deduplicates options by `value`, including nested children.
- Matches selected values against `value`, `label`, or `name` so legacy or hydrated values can still display.
- Can render nested options, disabled options, `href` options, descriptions, tooltips, and list/grid views.
- Uses a portal by default so the menu can escape table cells, cards, and overflow containers.
- Recalculates portal position on open, resize, and scroll.
- Body-portaled menus retain the standard layer of 130, raised above any higher ancestor layer of their owning control. This keeps dropdowns inside quick-add modals (layer 150) above the modal backdrop without raising background dropdowns above unrelated dialogs. Keep this calculation in `packages/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdownHelpers.ts`; regression command: `node --test scripts/test-advanced-dropdown-portal.cjs`.
- Provides keyboard support for arrow keys, Enter, Escape, Tab, and Space.
- Clears selection through the clear button when `isClearable` is true.
- Calls `onSelectOption` with the selected option, which is useful when a caller needs metadata beyond the selected value.
- Calls optional `onSearchChange` when the user types in the dropdown search input.

The search input inside the dropdown does not call the backend by itself. It filters the already-provided `options` array in memory, and callers that need backend search can listen to `onSearchChange`, debounce that value, and pass it into their lookup query.

## AppLookupDropdown

`AppLookupDropdown` wraps `AppAdvancedDropdown` for common lookup fields where the form needs both a stored code/id and a display name.

Its `onChange` signature is:

```ts
onChange: (idOrCode: string, name: string) => void;
```

When the user selects an option, the wrapper finds the option by `value` or `label` and returns:

- the selected value as `idOrCode`;
- the selected option's `name`, or an empty string when no option is found.

`<module>` forms use this for lookup fields such as Party Name, Responsibility Center, and Project Name so the code field and display-name field stay synchronized.

`AppLookupDropdown` also passes through `onOpen` and `onSearchChange` to `AppAdvancedDropdown`. Use these only when the caller owns lookup freshness behavior, such as refetching when a dropdown opens or backend-searching while the user types.

## Selection and Add Behavior

Dropdown selection should hydrate the available fields that belong to the selected option and the current `<module>` context.

Examples of fields that may be filled automatically:

- code/id fields paired with display-name fields;
- read-only code displays;
- default tax, account, currency, responsibility center, project, or contact fields;
- row-level calculated fields when the selected option changes calculation inputs.

The same rule applies when the user creates a new record through `addAction`. After the new record is created and selected, the `<module>` should map the created record into the same dropdown option shape and fill the same available fields that a normal dropdown selection would fill.

Do not put this fill logic inside `AppAdvancedDropdown`. The shared dropdown only renders options and reports selection. The caller decides which fields are available and which fields should be updated.

Copy From is the exception. Copy From is a source-transaction workflow, not a normal lookup selection. It should only copy the fields and rows defined by the `<module>` copy contract, even when the copied source contains additional data that a normal dropdown selection might use.

## useDebounce

`useDebounce<T>(value, delay = 500)` returns the latest value only after the value has stopped changing for the configured delay.

Implementation summary:

- Initializes state with the current value.
- Starts a `setTimeout` every time `value` or `delay` changes.
- Clears the prior timeout during cleanup.
- Updates the returned value only after the timeout completes.

Use it when a state change would otherwise cause too many expensive effects, such as backend searches. It is not a data-fetching hook; it only delays the value that another hook consumes.

## `<module>` Overview Flow

The overview page search uses `useDebounce` for backend fetching:

1. `<module>` overview state stores the raw search text in `query`.
2. `const debouncedQuery = useDebounce(query, 500)` delays backend search until typing pauses.
3. The React Query key includes `debouncedQuery`, status, date range, and amount range.
4. The `<module>` list service sends `search: debouncedQuery || undefined` to the backend.
5. React Query refetches when the debounced key changes.
6. `lastSyncedAt` updates after the list request succeeds.

This is the real-time list-search path. The user sees responsive typing, but the backend only receives requests after the debounce delay.

## `<module>` Form Lookup Flow

The action form uses live lookup queries, then gives the results to the dropdown for local filtering:

- `<module>` detail lookup hooks fetch party, responsibility center, and project options.
- `<module>` detail field components render those options with `AppLookupDropdown`.
- The dropdown's search box filters the current option list locally.
- Loading-aware empty messages distinguish loading from no results.
- Add actions open maintenance drawers when the user needs to create missing values.

Important preservation behavior:

- If the record has a saved code/id that is missing from the current lookup result, the hook prepends a fallback option from the current form values.
- This keeps edit/view mode records readable even when a historical lookup value is inactive, filtered out, or no longer returned by the lookup endpoint.

## Fresh Lookup Search Flow

Some form lookups need fresher data than the default cached lookup list. Use this pattern when a lookup should refresh as the dropdown reopens and should search the backend while the user types:

1. The field component stores raw lookup search text in local state.
2. `const debouncedSearch = useDebounce(search, 500)` delays backend lookup until typing pauses.
3. The detail lookup hook receives the debounced value and passes the trimmed search text into the relevant lookup query.
4. When a search term is present, the lookup uses `staleTime: 0` so React Query does not reuse an old cached result for that typed search.
5. `AppLookupDropdown` receives `onSearchChange={setSearch}` so dropdown typing updates the caller-owned search state.
6. `AppLookupDropdown` receives `onOpen={handleLookupOpen}` so reopening the dropdown calls the query's `refetch()` and picks up records added by another user.

This keeps the shared dropdown generic while still supporting fresh lookup data on reopen and debounced backend search while typing.

Keep display normalization in the lookup API or module mapper. Backend enum-style labels should be mapped to normal UI labels before they are passed to the dropdown description.

## `<module>` Entry Table Flow

`<module>` entry lookup hooks provide row-level dropdown data for the entry table:

- Source options come from the relevant shared lookup hook.
- Local store records can be merged in when the module allows newly-created records before a refetch.
- Options may carry metadata such as tax defaults or related account ids.
- Classification/type options should come from shared maintenance lookup hooks when they are reusable.
- VAT, EWT, and default-account options should come from shared tax hooks.
- Responsibility center options should come from the shared responsibility center lookup hook.

`<module>` entry column factories pass these options to `ModuleDataEntryDropdownCell`, which wraps `AppAdvancedDropdown` for table cells.

When a source option is selected:

- the row stores the source code/id from the option label/value;
- the row stores the source display name from the option name;
- metadata defaults are resolved from the option when applicable;
- calculated fields are recomputed immediately when the selected metadata changes calculation inputs.

When a compatibility field is selected, `<module>` code may need to write the same value to both the current field and any legacy-compatible fields used by existing data paths.

## Real-Time Data Notes

There are two different "real-time" behaviors:

- Backend search refresh: the `<module>` overview uses `useDebounce` plus React Query so typing eventually triggers a fresh list request.
- Lookup freshness: most `<module>` form and entry dropdowns use React Query lookup hooks with `DefaultLookupStaleTime` of five minutes. They fetch and cache lookup data, then the dropdown filters locally.
- Reopen refresh: a lookup caller can pass `onOpen` and call the query's `refetch()` when the dropdown opens so newly-created records can appear without waiting for stale time to expire.

If a dropdown should search the backend on a typed query, `AppAdvancedDropdown` does not do that by itself. The caller should own search state through `onSearchChange`, debounce it, pass it into a query hook, and feed the returned options back into the dropdown. The shared dropdown should remain focused on rendering and local selection behavior.

## Maintenance Rules

- Keep option normalization in module data mappers or lookup services.
- Keep dropdown rendering behavior in `advanced-dropdown`.
- Preserve `name` as primary display text and `label` as supporting text.
- Normalize enum-style backend labels, such as party types, before passing options to the dropdown.
- Keep `value` unique; duplicate values are intentionally removed.
- Preserve existing selected values when lookup results do not contain them.
- Use `AppLookupDropdown` when a field needs to update both code/id and display name.
- Use `onOpen` for caller-owned lookup refetches when dropdown reopen freshness is required.
- Use `onSelectOption` or extra option metadata when the caller needs defaults or other selected-record details.
- Apply the same field-hydration rules after `addAction` creates and selects a new option.
- Keep Copy From scoped to the fields and rows that the copy workflow explicitly owns.
- Use `useDebounce` around the caller-owned value that drives a backend query.
