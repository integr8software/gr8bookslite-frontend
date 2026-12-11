"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleTextareaDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleTextareaDialog";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { formatMoneyNumberInput, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  BeginningBalanceUploaderAccountingColumnId,
  BeginningBalanceUploaderRow,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";

const PartyFallbackValuePrefix = "bbu-party:";
const EntryDropdownBaseClassName =
  "[&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:px-3 [&_.app-advanced-dropdown-control]:shadow-none [&_.app-advanced-dropdown-control]:focus:ring-2 [&_.app-advanced-dropdown-control]:focus:ring-inset [&_.app-advanced-dropdown-control]:focus:ring-skyblue/35";

export function getPartyFallbackValue(partyName: string) {
  return `${PartyFallbackValuePrefix}${partyName}`;
}

export function entryDropdownClassName(error?: string) {
  return joinClasses(
    EntryDropdownBaseClassName,
    error &&
      "[&_.app-advanced-dropdown-control]:ring-2 [&_.app-advanced-dropdown-control]:ring-inset [&_.app-advanced-dropdown-control]:ring-red-500/45",
  );
}

export function entryCellControlClassName(extraClassName?: string) {
  return joinClasses(
    "h-10 w-full rounded-none border-0 bg-transparent px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:bg-skyblue/10 focus:ring-2 focus:ring-inset focus:ring-skyblue/35 disabled:cursor-not-allowed disabled:bg-offwhite/45 disabled:text-darknavy/35",
    extraClassName,
  );
}

export function LineInput({
  disabled = false,
  error,
  onChange,
  placeholder,
  readOnly = false,
  value,
}: {
  disabled?: boolean;
  error?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  value: string;
}) {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      readOnly={readOnly}
      title={error}
      className={entryCellControlClassName(error ? "ring-2 ring-inset ring-red-500/45" : "")}
    />
  );
}

export function LineAmountInput({
  allowNegative = true,
  disabled,
  error,
  onChange,
  value,
}: {
  allowNegative?: boolean;
  disabled: boolean;
  error?: string;
  onChange: (value: string) => void;
  value: string;
}) {
  const [draftValue, setDraftValue] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const numericValue = Number.parseFloat(value.replace(/,/g, "")) || 0;
  const displayValue = isEditing
    ? draftValue
    : numericValue !== 0
      ? formatMoneyNumberInput(numericValue.toFixed(2), true)
      : "";

  function handleValueChange(nextValue: string) {
    setDraftValue(nextValue);
    const parsed = parseMoneyNumberInput(nextValue);
    onChange(parsed === 0 ? "" : parsed.toFixed(2));
  }

  return (
    <MoneyNumberField
      allowNegative={allowNegative}
      value={displayValue}
      onValueChange={handleValueChange}
      onFocus={() => {
        setDraftValue(displayValue);
        setIsEditing(true);
      }}
      onBlur={() => {
        setDraftValue("");
        setIsEditing(false);
      }}
      disabled={disabled}
      title={error}
      className={entryCellControlClassName(
        joinClasses("text-right tabular-nums", error ? "ring-2 ring-inset ring-red-500/45" : ""),
      )}
    />
  );
}

export function PartyDropdown({
  canAddPartyName = false,
  isReadonly,
  onAddPartyName,
  onOpen,
  onSelect,
  options,
  partyCode,
  partyName,
}: {
  canAddPartyName?: boolean;
  isReadonly: boolean;
  onAddPartyName?: () => void;
  onOpen?: () => void;
  onSelect: (partyCode: string, partyName: string) => void;
  options: AppAdvancedDropdownOption[];
  partyCode: string;
  partyName: string;
}) {
  return (
    <AppAdvancedDropdown
      addAction={
        !isReadonly && canAddPartyName && onAddPartyName
          ? {
              label: "Add Party Name",
              onClick: onAddPartyName,
            }
          : undefined
      }
      value={partyCode || getPartyFallbackValue(partyName)}
      readOnly={isReadonly}
      options={options}
      placeholder="Select Party Name"
      searchPlaceholder="Search Party Name"
      className={entryDropdownClassName()}
      showSelectedDetails
      onOpen={onOpen}
      onChange={(value) => {
        const selectedValue = String(value ?? "");
        const party = options.find((option) => option.value === selectedValue);
        const isFallbackValue = selectedValue.startsWith(PartyFallbackValuePrefix);

        onSelect(
          isFallbackValue ? "" : (party?.value ?? ""),
          party?.name ?? (isFallbackValue ? selectedValue.replace(PartyFallbackValuePrefix, "") : ""),
        );
      }}
    />
  );
}

export function ParticularsCell({
  error,
  isReadonly,
  onOpen,
  onUpdate,
  value,
}: {
  error?: string;
  isReadonly: boolean;
  onOpen: () => void;
  onUpdate: (value: string) => void;
  value: string;
}) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_2.5rem]">
      <LineInput error={error} value={value} onChange={onUpdate} readOnly={isReadonly} placeholder="Opening balance particulars" />
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex h-10 items-center justify-center border-l border-darknavy/10 bg-white text-darknavy/65 transition hover:bg-skyblue/10 hover:text-darknavy focus:outline-none focus:ring-2 focus:ring-inset focus:ring-skyblue/35"
        aria-label="Open particulars"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ParticularsEditorDialog({
  isOpen,
  isReadonly,
  onClose,
  onSave,
  subtitle,
  textareaId,
  value,
}: {
  isOpen: boolean;
  isReadonly: boolean;
  onClose: () => void;
  onSave: (value: string) => void;
  subtitle: string;
  textareaId: string;
  value: string;
}) {
  return (
    <ModuleTextareaDialog
      isOpen={isOpen}
      isReadonly={isReadonly}
      title="Particulars"
      subtitle={subtitle}
      textareaId={textareaId}
      value={value}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

export function ResponsibilityCenterDropdown({
  isReadonly,
  onChange,
  options,
  value,
}: {
  isReadonly: boolean;
  onChange: (value: string) => void;
  options: AppAdvancedDropdownOption[];
  value: string;
}) {
  return (
    <AppAdvancedDropdown
      value={value}
      readOnly={isReadonly}
      options={options}
      placeholder="Select responsibility center"
      searchPlaceholder="Search responsibility center"
      className={entryDropdownClassName()}
      onChange={(nextValue) => onChange(String(nextValue ?? ""))}
    />
  );
}

export function moveColumnId<TColumnId extends string>(
  columnOrder: TColumnId[],
  fromColumnId: TColumnId,
  toColumnId: TColumnId,
) {
  const fromIndex = columnOrder.indexOf(fromColumnId);
  const toIndex = columnOrder.indexOf(toColumnId);

  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return columnOrder;
  }

  const nextOrder = [...columnOrder];
  const [movedColumn] = nextOrder.splice(fromIndex, 1);

  nextOrder.splice(toIndex, 0, movedColumn);
  return nextOrder;
}

export function updateVisibleColumnIds<TColumnId extends string>(
  visibleColumnIds: TColumnId[],
  columnOrder: TColumnId[],
  columnId: TColumnId,
  isVisible: boolean,
) {
  if (isVisible) {
    const nextVisibleIds = new Set([...visibleColumnIds, columnId]);
    return columnOrder.filter((currentColumnId) => nextVisibleIds.has(currentColumnId));
  }

  if (visibleColumnIds.length <= 1) {
    return visibleColumnIds;
  }

  return visibleColumnIds.filter((currentColumnId) => currentColumnId !== columnId);
}

export function calculateAccountingColumnFitWidth({
  columnId,
  columnLabels,
  entries,
}: {
  columnId: BeginningBalanceUploaderAccountingColumnId;
  columnLabels: Record<BeginningBalanceUploaderAccountingColumnId, string>;
  entries: BeginningBalanceUploaderRow[];
}) {
  const headerWidth = estimateTextWidth(columnLabels[columnId], 76);
  const contentWidth = entries.reduce(
    (currentWidth, entry) => Math.max(currentWidth, estimateTextWidth(String(entry[columnId] ?? ""), 24)),
    50,
  );

  return Math.max(headerWidth, contentWidth);
}

function estimateTextWidth(value: string, padding: number) {
  return clampColumnWidth(value.trim().length * 7.5 + padding);
}
