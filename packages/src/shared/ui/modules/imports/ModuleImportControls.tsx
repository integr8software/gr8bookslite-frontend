"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  CheckSquare2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  LoaderCircle,
  Plus,
  Rows3,
  Trash2,
  Upload,
} from "lucide-react";
import { AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { isTabularPaste } from "@gr8books/frontend/shared/utils/clipboard.util";
import {
  ModuleImportDefaultAcceptedFileExtensions,
  ModuleImportDefaultAcceptedFileLabel,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { ClickOrDragDropFile } from "@gr8books/frontend/shared/ui/modules/imports/ClickOrDragDropFile";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { getModuleImportOptionValue, isModuleImportOptionValue } from "@gr8books/frontend/shared/utils/module-import.util";

export type ModuleImportMode = "all-rows" | "all-valid" | "selected-valid";

export type ModuleImportProgress = {
  imported: number;
  total: number;
};

export function ModuleImportHeaderActions({
  accept = ModuleImportDefaultAcceptedFileExtensions,
  disabled,
  isParsing,
  templateDisabled,
  onDownloadTemplate,
  onFileSelect,
}: {
  accept?: string;
  disabled?: boolean;
  isParsing?: boolean;
  onDownloadTemplate?: () => void;
  templateDisabled?: boolean;
  onFileSelect: (file: File | undefined) => void;
}) {
  return (
    <>
      <ClickOrDragDropFile
        accept={accept}
        disabled={disabled}
        isBusy={isParsing}
        label="Upload"
        size="short"
        className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-darknavy/12 bg-white px-3 text-xs font-semibold text-darknavy transition hover:bg-purple-500/8 disabled:cursor-not-allowed"
        onFileSelect={onFileSelect}
      />
      {onDownloadTemplate ? (
        <button
          type="button"
          onClick={onDownloadTemplate}
          disabled={disabled || templateDisabled}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-darknavy/12 bg-white px-3 text-xs font-semibold text-darknavy transition hover:bg-purple-500/8 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Download Template</span>
        </button>
      ) : null}
    </>
  );
}

export function ModuleImportEmptyDropzone({
  accept = ModuleImportDefaultAcceptedFileExtensions,
  acceptedFileLabel = ModuleImportDefaultAcceptedFileLabel,
  disabled,
  isParsing,
  maxFileSizeLabel = AppMaxFileUploadSizeLabel,
  onFileSelect,
}: {
  accept?: string;
  acceptedFileLabel?: string;
  disabled?: boolean;
  isParsing?: boolean;
  maxFileSizeLabel?: string;
  onFileSelect: (file: File | undefined) => void;
}) {
  return (
    <ClickOrDragDropFile
      accept={accept}
      acceptedFileLabel={`${acceptedFileLabel} · Up to ${maxFileSizeLabel}`}
      disabled={disabled}
      isBusy={isParsing}
      label="Upload or Drag and Drop Files"
      size="medium"
      stackable
      className="module-import-empty-dropzone mx-auto inline-flex min-h-20 w-[min(26rem,calc(100%-2rem))] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-purple-300 bg-purple-500/8 px-4 py-3 text-center text-sm font-semibold text-purple-500 transition hover:bg-purple-500/12"
      onFileSelect={onFileSelect}
    />
  );
}

export function ModuleImportProgressPanel({
  label = "Importing queued data",
  progress,
}: {
  label?: string;
  progress: ModuleImportProgress;
}) {
  const progressPercent = progress.total > 0 ? Math.round((progress.imported / progress.total) * 100) : 0;

  return (
    <div className="rounded-lg border border-skyblue/20 bg-skyblue/8 p-3">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-darknavy">
        <span>{label}</span>
        <span>{progressPercent}%</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-skyblue transition-all" style={{ width: `${progressPercent}%` }} />
      </div>
      <p className="mt-2 text-xs font-medium text-darknavy/55">
        {progress.imported} of {progress.total} rows imported
      </p>
    </div>
  );
}

export function ModuleImportSelectionHeader({
  checked,
  disabled,
  isOpen,
  onClearSelection,
  onSelectAll,
  onSelectPage,
  onToggleOpen,
}: {
  checked: boolean;
  disabled?: boolean;
  isOpen: boolean;
  onClearSelection: () => void;
  onSelectAll: () => void;
  onSelectPage: () => void;
  onToggleOpen: () => void;
}) {
  const menuRef = useCloseOnOutsidePointer<HTMLTableCellElement>(isOpen, onToggleOpen);

  return (
    <th
      ref={menuRef}
      className="module-import-preview-header module-import-selection-column sticky left-0 top-0 z-40 h-10 px-0 text-center"
      style={{
        boxSizing: "border-box",
        minWidth: ModuleImportSelectionColumnWidth,
        width: ModuleImportSelectionColumnWidth,
        maxWidth: ModuleImportSelectionColumnWidth,
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        readOnly
        disabled={disabled}
        onClick={(event) => {
          event.preventDefault();
          onToggleOpen();
        }}
        aria-label="Choose rows to select"
        title="Choose rows to select"
        className="h-4 w-4 rounded border-white/70 bg-white/15 text-white focus:ring-white/35 disabled:opacity-45"
      />
      {isOpen ? (
        <div
          role="menu"
          className="absolute left-2 top-full z-50 mt-1 w-48 overflow-hidden rounded-md border border-darknavy/10 bg-white py-1 text-left text-xs font-semibold normal-case text-darknavy shadow-lg"
        >
          <button type="button" role="menuitem" onClick={onSelectPage} className="block w-full px-3 py-2 text-left hover:bg-skyblue/8">
            Select current page
          </button>
          <button type="button" role="menuitem" onClick={onSelectAll} className="block w-full px-3 py-2 text-left hover:bg-skyblue/8">
            Select all records
          </button>
          {checked ? (
            <button
              type="button"
              role="menuitem"
              onClick={onClearSelection}
              className="block w-full border-t border-darknavy/8 px-3 py-2 text-left text-coralpink hover:bg-coralpink/8"
            >
              Clear selection
            </button>
          ) : null}
        </div>
      ) : null}
    </th>
  );
}

export function ModuleImportRowNumberHeader() {
  return (
    <th
      className="module-import-preview-header sticky top-0 z-40 h-10 px-0 text-center"
      style={{
        boxSizing: "border-box",
        left: ModuleImportSelectionColumnWidth,
        minWidth: ModuleImportRowNumberColumnWidth,
        width: ModuleImportRowNumberColumnWidth,
        maxWidth: ModuleImportRowNumberColumnWidth,
      }}
    >
      No.
    </th>
  );
}

export function ModuleImportRowNumberCell({
  disabled,
  rowId,
  rowNumber,
  onMoveRow,
}: {
  disabled?: boolean;
  rowId: string;
  rowNumber: number;
  onMoveRow?: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
}) {
  return (
    <td
      draggable={Boolean(onMoveRow) && !disabled}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/x-module-import-row", rowId);
        event.currentTarget.dataset.dragging = "true";
      }}
      onDragEnd={(event) => {
        delete event.currentTarget.dataset.dragging;
        delete event.currentTarget.dataset.dropPosition;
      }}
      onDragOver={(event) => {
        if (!disabled && onMoveRow) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          event.currentTarget.dataset.dropPosition =
            event.clientY < event.currentTarget.getBoundingClientRect().top + event.currentTarget.offsetHeight / 2 ? "before" : "after";
        }
      }}
      onDragLeave={(event) => delete event.currentTarget.dataset.dropPosition}
      onDrop={(event) => {
        event.preventDefault();
        const sourceRowId = event.dataTransfer.getData("text/x-module-import-row");
        const position = event.currentTarget.dataset.dropPosition === "after" ? "after" : "before";
        delete event.currentTarget.dataset.dropPosition;
        if (sourceRowId && sourceRowId !== rowId) {
          onMoveRow?.(sourceRowId, rowId, position);
        }
      }}
      className={joinClasses(
        "module-import-row-number sticky z-20 px-0 text-center font-semibold tabular-nums text-darknavy/70",
        onMoveRow && !disabled && "cursor-grab active:cursor-grabbing",
      )}
      style={{
        boxSizing: "border-box",
        left: ModuleImportSelectionColumnWidth,
        minWidth: ModuleImportRowNumberColumnWidth,
        width: ModuleImportRowNumberColumnWidth,
        maxWidth: ModuleImportRowNumberColumnWidth,
      }}
    >
      <span
        className={joinClasses(
          "flex h-full min-h-10 w-full items-center justify-center",
          rowNumber >= 10000 ? "text-[10px]" : rowNumber >= 1000 ? "text-[11px]" : rowNumber >= 100 ? "text-xs" : "text-sm",
          onMoveRow && "module-import-row-number-drag-handle transition active:cursor-grabbing",
        )}
        title={onMoveRow ? `Drag row ${rowNumber} to reorder` : undefined}
      >
        {rowNumber}
      </span>
    </td>
  );
}

export function ModuleImportFooter({
  canImportAllRows,
  canImportAllValid,
  canImportSelectedValid,
  importLabel,
  importMode,
  isBusy,
  isImportMenuOpen,
  selectedValidRowsCount,
  totalRowsCount,
  validRowsCount,
  onCancel,
  onBackToMapping,
  onImport,
  onReset,
  onSetImportMode,
  onToggleImportMenu,
}: {
  canImportAllRows: boolean;
  canImportAllValid: boolean;
  canImportSelectedValid: boolean;
  importLabel: string;
  importMode: ModuleImportMode;
  isBusy?: boolean;
  isImportMenuOpen: boolean;
  selectedValidRowsCount: number;
  totalRowsCount: number;
  validRowsCount: number;
  onCancel: () => void;
  onBackToMapping?: () => void;
  onImport: (mode: ModuleImportMode) => void;
  onReset: () => void;
  onSetImportMode: (mode: ModuleImportMode) => void;
  onToggleImportMenu: () => void;
}) {
  const menuRef = useCloseOnOutsidePointer<HTMLDivElement>(isImportMenuOpen, onToggleImportMenu);
  const canImportCurrentMode =
    importMode === "selected-valid" ? canImportSelectedValid : importMode === "all-valid" ? canImportAllValid : canImportAllRows;

  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] lg:items-center">
      <button
        type="button"
        onClick={onReset}
        disabled={isBusy}
        className="order-2 inline-flex h-10 w-full items-center justify-center rounded-md border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:cursor-not-allowed disabled:opacity-55 lg:order-none lg:w-auto"
      >
        Reset
      </button>
      <div className="hidden lg:block" aria-hidden="true" />
      <button
        type="button"
        onClick={onCancel}
        disabled={isBusy}
        className="order-3 inline-flex h-10 w-full items-center justify-center rounded-md border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:cursor-not-allowed disabled:opacity-55 lg:order-none lg:w-auto"
      >
        Cancel
      </button>
      {onBackToMapping ? (
        <button
          type="button"
          onClick={onBackToMapping}
          disabled={isBusy}
          className="order-3 inline-flex h-10 items-center justify-center rounded-md border border-darknavy/20 bg-white px-4 text-sm font-semibold text-darknavy disabled:opacity-55 lg:order-none"
        >
          Back to mapping
        </button>
      ) : null}
      <div ref={menuRef} className="order-1 col-span-2 relative flex w-full lg:order-none lg:col-span-1 lg:w-auto">
        <button
          type="button"
          onClick={() => onImport(importMode)}
          disabled={!canImportCurrentMode}
          className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-l-md bg-skyblue px-4 text-sm font-semibold text-white transition hover:bg-skyblue/85 disabled:cursor-not-allowed disabled:opacity-55 lg:h-10 lg:w-auto"
        >
          {isBusy ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-4 w-4" aria-hidden="true" />
          )}
          {importLabel}
        </button>
        <button
          type="button"
          onClick={onToggleImportMenu}
          disabled={!canImportAllRows && !canImportAllValid && !canImportSelectedValid}
          className="inline-flex h-11 w-11 items-center justify-center rounded-r-md border-l border-white/25 bg-skyblue text-white transition hover:bg-skyblue/85 disabled:cursor-not-allowed disabled:opacity-55 lg:h-10"
          aria-label="Choose import type"
          aria-expanded={isImportMenuOpen}
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
        {isImportMenuOpen ? (
          <div
            role="menu"
            className="absolute bottom-full right-0 z-50 mb-1 w-64 overflow-hidden rounded-md border border-darknavy/10 bg-white py-1 text-left text-xs font-semibold text-darknavy shadow-lg"
          >
            <ImportModeMenuItem
              count={totalRowsCount}
              disabled={!canImportAllRows}
              label="Import all rows"
              onClick={() => onSetImportMode("all-rows")}
            />
            <ImportModeMenuItem
              count={validRowsCount}
              disabled={!canImportAllValid}
              label="Import all valid rows"
              onClick={() => onSetImportMode("all-valid")}
            />
            <ImportModeMenuItem
              count={selectedValidRowsCount}
              disabled={!canImportSelectedValid}
              label="Import selected valid rows"
              onClick={() => onSetImportMode("selected-valid")}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ImportModeMenuItem({ count, disabled, label, onClick }: { count: number; disabled: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      disabled={disabled}
      className="block w-full border-t border-darknavy/8 px-3 py-2 text-left first:border-t-0 hover:bg-skyblue/8 disabled:cursor-not-allowed disabled:opacity-45"
    >
      {label} ({count})
    </button>
  );
}

export function ModuleImportPageNavigation({
  currentPage,
  errorPages = [],
  totalPages,
  onGoToPage,
  onNextPage,
  onPreviousPage,
}: {
  currentPage: number;
  errorPages?: readonly { page: number; errorCount: number }[];
  totalPages: number;
  onGoToPage: (page: number) => void;
  onNextPage: () => void;
  onPreviousPage: () => void;
}) {
  const visiblePages = getVisibleImportPages(currentPage, totalPages);

  return (
    <div className={joinClasses("flex min-w-0 items-center gap-1", errorPages.length > 0 && "flex-wrap")}>
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={onPreviousPage}
        className="module-import-page-button"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {visiblePages.map((page) => {
        const errorCount = errorPages.find((item) => item.page === page)?.errorCount ?? 0;
        const hasErrors = errorCount > 0;
        const errorLabel = hasErrors ? `Page ${page}: ${errorCount} invalid ${errorCount === 1 ? "row" : "rows"}` : undefined;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onGoToPage(page)}
            className={joinClasses(
              "module-import-page-button",
              page === currentPage && (hasErrors ? "ring-2 ring-darknavy/60 ring-offset-1" : "bg-purple-500 text-white"),
            )}
            data-invalid={hasErrors ? "true" : undefined}
            title={errorLabel}
            aria-label={errorLabel}
            aria-current={page === currentPage ? "page" : undefined}
          >
            {page}
          </button>
        );
      })}
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={onNextPage}
        className="module-import-page-button"
        aria-label="Next page"
      >
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {errorPages.length > 0 ? (
        <select
          aria-label="Go to a page with validation errors"
          value=""
          onChange={(event) => {
            if (event.target.value) onGoToPage(Number(event.target.value));
          }}
          className="h-8 max-w-full rounded-md border border-coralpink bg-white px-2 text-xs font-semibold text-darknavy"
        >
          <option value="">Error pages ({errorPages.length})</option>
          {errorPages.map(({ page, errorCount }) => (
            <option key={page} value={page}>Page {page} ({errorCount} invalid {errorCount === 1 ? "row" : "rows"})</option>
          ))}
        </select>
      ) : null}
    </div>
  );
}

export function ModuleImportPaginationBar({
  currentPage,
  errorPages = [],
  invalidCount,
  isBusy,
  removeLabel,
  selectedCount,
  totalRowsCount,
  totalPages,
  onAddRow,
  onGoToPage,
  onNextPage,
  onPreviousPage,
  onRemoveSelected,
}: {
  currentPage: number;
  errorPages?: readonly { page: number; errorCount: number }[];
  invalidCount: number;
  isBusy?: boolean;
  removeLabel?: string;
  selectedCount: number;
  totalRowsCount: number;
  totalPages: number;
  onAddRow: () => void;
  onGoToPage: (page: number) => void;
  onNextPage: () => void;
  onPreviousPage: () => void;
  onRemoveSelected: () => void;
}) {
  return (
    <div className="grid items-center gap-2 border-t border-darknavy/10 bg-white px-2 py-1.5 lg:grid-cols-[1fr_auto_1fr]">
      <ModuleImportPageNavigation
        currentPage={currentPage}
        errorPages={errorPages}
        totalPages={totalPages}
        onGoToPage={onGoToPage}
        onNextPage={onNextPage}
        onPreviousPage={onPreviousPage}
      />
      <div className="flex items-center justify-center gap-3 text-xs font-semibold text-darknavy/55">
        <ImportCount icon={<Rows3 className="h-4 w-4" />} label="Total Rows" value={totalRowsCount} />
        <ImportCount icon={<CheckSquare2 className="h-4 w-4" />} label="Selected" value={selectedCount} />
        <ImportCount icon={<AlertTriangle className="h-4 w-4" />} label="Invalid Rows" value={invalidCount} tone="danger" />
      </div>
      <div className="flex flex-wrap justify-self-end gap-1.5">
        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onRemoveSelected}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-coralpink/25 px-2 text-xs font-semibold text-coralpink transition hover:bg-coralpink/8 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          {removeLabel ?? (selectedCount > 0 ? `Remove ${selectedCount} ${selectedCount === 1 ? "Row" : "Rows"}` : "Remove Row")}
        </button>
        <button
          type="button"
          onClick={onAddRow}
          disabled={isBusy}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-skyblue bg-skyblue px-3 text-xs font-bold text-white shadow-sm transition hover:bg-skyblue/85 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Row
        </button>
      </div>
    </div>
  );
}

function ImportCount({ icon, label, tone, value }: { icon: ReactNode; label: string; tone?: "danger"; value: number }) {
  return (
    <span
      className={joinClasses("inline-flex items-center gap-1", tone === "danger" && value > 0 ? "text-coralpink" : "")}
      title={`${label}: ${value}`}
    >
      {icon}
      <span className="hidden xl:inline">{label}:</span>
      <span>{value}</span>
    </span>
  );
}

function getVisibleImportPages(currentPage: number, totalPages: number) {
  const count = Math.min(5, totalPages);
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - count + 1));
  return Array.from({ length: count }, (_, index) => start + index);
}

export function ModuleImportEditableCell({
  commitOnBlur = false,
  errors,
  suggestions,
  warnings,
  type = "text",
  value,
  onChange,
  onPaste,
}: {
  commitOnBlur?: boolean;
  errors?: string[];
  suggestions?: { value: string; label: string }[];
  warnings?: string[];
  type?: "number" | "text";
  value: string;
  onChange: (value: string) => void;
  onPaste?: (text: string) => void;
}) {
  const suggestionId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const inputValue = commitOnBlur ? draft ?? value : value;
  const messages = [...(errors ?? []), ...(warnings ?? [])];

  return (
    <label className="relative block">
      <input
        type={type}
        list={suggestions?.length ? suggestionId : undefined}
        min={type === "number" ? 0 : undefined}
        value={inputValue}
        onCopy={(event) => {
          event.preventDefault();
          event.clipboardData.setData("text/plain", inputValue);
        }}
        onChange={(event) => {
          const nextValue = event.target.value;

          if (type === "number" && nextValue.trim() && Number(nextValue) < 0) {
            return;
          }

          if (commitOnBlur) setDraft(nextValue);
          else onChange(nextValue);
        }}
        onBlur={() => {
          if (commitOnBlur && draft !== null) {
            setDraft(null);
            onChange(draft);
          }
        }}
        onKeyDown={(event) => {
          if (type === "number" && ["-", "+", ".", "e", "E"].includes(event.key)) {
            event.preventDefault();
          }
        }}
        onPaste={(event) => {
          const text = event.clipboardData.getData("text");

          if (type === "number" && !isTabularPaste(text) && !/^\d+$/.test(text.trim())) {
            event.preventDefault();
            return;
          }

          if (onPaste && isTabularPaste(text)) {
            event.preventDefault();
            if (commitOnBlur) setDraft(null);
            onPaste(text);
          }
        }}
        onWheel={(event) => {
          if (type === "number") {
            event.currentTarget.blur();
          }
        }}
        title={messages.join(" ")}
        className={joinClasses(
          "h-9 w-full rounded-md border bg-white px-2 text-sm font-medium text-darknavy outline-none transition focus:ring-2",
          messages.length ? "pr-9" : "",
          errors?.length
            ? "border-coralpink/45 focus:border-coralpink focus:ring-coralpink/15"
            : warnings?.length
              ? "border-amber-400/70 focus:border-amber-500 focus:ring-amber-500/15"
              : "border-darknavy/12 focus:border-skyblue focus:ring-skyblue/15",
        )}
      />
      {suggestions?.length ? <datalist id={suggestionId}>{suggestions.map((suggestion) => <option key={`${suggestion.value}-${suggestion.label}`} value={suggestion.value} label={suggestion.label} />)}</datalist> : null}
      <ModuleImportCellIssueIcon errors={errors} warnings={warnings} />
    </label>
  );
}

export function ModuleImportEditableSelect<TOption extends string>({
  errors,
  getOptionLabel,
  warnings,
  options,
  value,
  onChange,
  onPaste,
}: {
  errors?: string[];
  getOptionLabel?: (option: TOption) => string;
  warnings?: string[];
  options: readonly TOption[];
  value: string;
  onChange: (value: TOption) => void;
  onPaste?: (text: string) => void;
}) {
  const messages = [...(errors ?? []), ...(warnings ?? [])];
  const canonicalValue = getModuleImportOptionValue(value, options) ?? value;
  const hasInvalidValue = value.trim() !== "" && !isModuleImportOptionValue(value, options);

  return (
    <label className="relative block">
      <select
        value={canonicalValue}
        aria-invalid={hasInvalidValue || Boolean(errors?.length)}
        onCopy={(event) => {
          event.preventDefault();
          event.clipboardData.setData("text/plain", canonicalValue);
        }}
        onChange={(event) => onChange(event.target.value as TOption)}
        onPaste={(event) => {
          const text = event.clipboardData.getData("text");

          if (onPaste && text.trim()) {
            event.preventDefault();
            onPaste(text);
          }
        }}
        title={messages.join(" ")}
        className={joinClasses(
          "h-9 w-full rounded-md border bg-white px-2 text-sm font-medium text-darknavy outline-none transition focus:ring-2",
          messages.length ? "pr-9" : "",
          errors?.length
            ? "border-coralpink/45 focus:border-coralpink focus:ring-coralpink/15"
            : warnings?.length
              ? "border-amber-400/70 focus:border-amber-500 focus:ring-amber-500/15"
              : "border-darknavy/12 focus:border-skyblue focus:ring-skyblue/15",
        )}
      >
        {hasInvalidValue ? <option value={value}>Invalid selection: {value}</option> : null}
        {options.map((option) => (
          <option key={option} value={option}>
            {getOptionLabel?.(option) ?? option}
          </option>
        ))}
      </select>
      <ModuleImportCellIssueIcon errors={errors} warnings={warnings} />
    </label>
  );
}

export function ModuleImportCellIssueIcon({ errors, warnings }: { errors?: string[]; warnings?: string[] }) {
  const messages = [...(errors ?? []), ...(warnings ?? [])];

  if (messages.length === 0) {
    return null;
  }

  const hasErrors = Boolean(errors?.length);

  return (
    <span
      className={joinClasses(
        "absolute right-2 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border bg-white",
        hasErrors ? "border-coralpink/45 text-coralpink" : "border-amber-400/70 text-amber-600",
      )}
      title={messages.join(" ")}
      aria-label={messages.join(" ")}
    >
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}

function useCloseOnOutsidePointer<TElement extends HTMLElement>(isOpen: boolean, onClose: () => void) {
  const ref = useRef<TElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function closeMenu(event: PointerEvent) {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) {
        onClose();
      }
    }

    function closeMenuOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("pointerdown", closeMenu);
    document.addEventListener("keydown", closeMenuOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeMenu);
      document.removeEventListener("keydown", closeMenuOnEscape);
    };
  }, [isOpen, onClose]);

  return ref;
}
