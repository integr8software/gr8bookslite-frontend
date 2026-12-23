"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PaginationState } from "@tanstack/react-table";
import { ChevronDown, Copy, LoaderCircle, Search } from "lucide-react";
import toast from "react-hot-toast";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { AppCopyFromColumnLabels, AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { TransactionCopyFromDialog } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDialog";
import {
  EmptyCopyFromFilters,
  type TransactionCopyFromFiltersValue,
} from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromFilters";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export type { AppCopyFromRecord };

const CopyFromPageSize = 10;

export function TransactionCopyFromDropdown({
  columnLabels,
  density = "default",
  disabled = false,
  isLoading = false,
  isApplying: externalApplying = false,
  isSourceApplied = false,
  enableSourceSearch = false,
  lockedPartyName,
  lockedFundId,
  records,
  restrictToSameParty = false,
  restrictToSameFund = false,
  selectionMode = "multiple",
  showClearSelection = false,
  displayMode = "default",
  targetLabel = "voucher",
  sources,
  sourceDisplay,
  onApply,
  onOpen,
  onSourceOpen,
  onRefresh,
}: {
  columnLabels?: AppCopyFromColumnLabels;
  density?: "default" | "compact";
  disabled?: boolean;
  isLoading?: boolean;
  isApplying?: boolean;
  isSourceApplied?: boolean;
  enableSourceSearch?: boolean;
  lockedPartyName?: string;
  lockedFundId?: string;
  records: AppCopyFromRecord[];
  restrictToSameParty?: boolean;
  restrictToSameFund?: boolean;
  selectionMode?: "multiple" | "single";
  showClearSelection?: boolean;
  displayMode?: "default" | "petty-cash-voucher" | "cash-advance-disbursement";
  targetLabel?: string;
  sources: string[];
  sourceDisplay?: Record<
    string,
    {
      columnLabels?: AppCopyFromColumnLabels;
      displayMode?: "default" | "petty-cash-voucher" | "cash-advance-disbursement";
      selectionMode?: "multiple" | "single";
    }
  >;
  onApply: (recordIds: string[], source: string) => Promise<unknown> | void;
  onOpen?: () => Promise<unknown> | void;
  onSourceOpen?: (source: string) => Promise<unknown> | void;
  onRefresh?: () => Promise<unknown> | void;
}) {
  const availableSources = useMemo(() => sources.filter((source) => source.trim() !== ""), [sources]);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [sourceQuery, setSourceQuery] = useState("");
  const [activeSource, setActiveSource] = useState("");
  const [filters, setFilters] = useState<TransactionCopyFromFiltersValue>(EmptyCopyFromFilters);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: CopyFromPageSize,
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isApplying, setIsApplying] = useState(false);
  const copyIsApplying = externalApplying || isApplying;
  const availableSourceSet = useMemo(() => new Set(availableSources), [availableSources]);
  const filteredSources = useMemo(() => {
    const normalizedQuery = sourceQuery.trim().toLowerCase();

    return enableSourceSearch && normalizedQuery
      ? availableSources.filter((source) => source.toLowerCase().includes(normalizedQuery))
      : availableSources;
  }, [availableSources, enableSourceSearch, sourceQuery]);
  const isDialogOpen = activeSource !== "";
  const activeSelectionMode = sourceDisplay?.[activeSource]?.selectionMode ?? selectionMode;
  const sourceRecords = useMemo(
    () => records.filter((record) => availableSourceSet.has(record.source) && record.source === activeSource),
    [activeSource, availableSourceSet, records],
  );
  const filteredRecords = useMemo(() => filterCopyFromRecords(sourceRecords, filters), [filters, sourceRecords]);

  const { activePartyDisplayName, disabledIds, disabledReasons } = useMemo(() => {
    const disabledSet = new Set<string>();
    const reasons = new Map<string, string>();

    for (const record of sourceRecords) {
      if (record.disabled) {
        disabledSet.add(record.id);
        reasons.set(record.id, record.disabledReason || "Already added");
      }
    }

    let activeParty = "";
    let displayName = "";
    if (restrictToSameParty) {
      const normalizedLockedParty = lockedPartyName?.trim().toLowerCase() ?? "";
      if (normalizedLockedParty) {
        activeParty = normalizedLockedParty;
        displayName = lockedPartyName?.trim() ?? "";
      } else if (selectedIds.length > 0) {
        const firstSelectedRecord = sourceRecords.find((record) => selectedIds.includes(record.id));
        if (firstSelectedRecord?.partyName) {
          activeParty = firstSelectedRecord.partyName.trim().toLowerCase();
          displayName = firstSelectedRecord.partyName.trim();
        }
      }

      if (activeParty) {
        for (const record of sourceRecords) {
          if (!disabledSet.has(record.id)) {
            const recParty = record.partyName?.trim().toLowerCase() ?? "";
            if (recParty && recParty !== activeParty) {
              disabledSet.add(record.id);
              reasons.set(record.id, `Different party (${record.partyName})`);
            }
          }
        }
      }
    }

    const activeFund = restrictToSameFund ? getActiveFundId(sourceRecords, lockedFundId, selectedIds) : "";
    if (activeFund) {
      for (const record of sourceRecords) {
        if (!disabledSet.has(record.id) && record.fundId && record.fundId !== activeFund) {
          disabledSet.add(record.id);
          reasons.set(record.id, record.fundName ? `Different fund (${record.fundName})` : "Different fund");
        }
      }
    }

    return {
      activePartyDisplayName: displayName,
      disabledIds: disabledSet,
      disabledReasons: reasons,
    };
  }, [lockedFundId, lockedPartyName, restrictToSameFund, restrictToSameParty, selectedIds, sourceRecords]);


  useEffect(() => {
    if (!isMenuOpen && !isDialogOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDialog();
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDialogOpen, isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMenuOpen]);

  function openSource(source: string) {
    setActiveSource(source);
    void onSourceOpen?.(source);
    setSelectedIds([]);
    setFilters(EmptyCopyFromFilters);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
    setIsMenuOpen(false);
  }

  function updateFilters(nextFilters: TransactionCopyFromFiltersValue) {
    setFilters(nextFilters);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

  function closeDialog() {
    setActiveSource("");
    setSelectedIds([]);
    setFilters(EmptyCopyFromFilters);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }

  function toggleRecord(recordId: string) {
    if (disabledIds.has(recordId)) {
      return;
    }

    setSelectedIds((currentIds) => {
      if (activeSelectionMode === "single") {
        return currentIds.includes(recordId) ? [] : [recordId];
      }

      return currentIds.includes(recordId) ? currentIds.filter((currentId) => currentId !== recordId) : [...currentIds, recordId];
    });
  }

  function toggleBatch(recordIds: string[], shouldSelect: boolean) {
    setSelectedIds((currentIds) => {
      if (!shouldSelect) {
        const toRemove = new Set(recordIds);
        return currentIds.filter((id) => !toRemove.has(id));
      }

      if (restrictToSameParty) {
        const normalizedLockedParty = lockedPartyName?.trim().toLowerCase() ?? "";
        const activeParty =
          normalizedLockedParty ||
          (() => {
            if (currentIds.length > 0) {
              const first = sourceRecords.find((r) => currentIds.includes(r.id));
              return first?.partyName?.trim().toLowerCase() ?? "";
            }
            const firstNew = sourceRecords.find((r) => recordIds.includes(r.id));
            return firstNew?.partyName?.trim().toLowerCase() ?? "";
          })();

        if (activeParty) {
          const validNewIds = recordIds.filter((id) => {
            if (disabledIds.has(id)) return false;
            const rec = sourceRecords.find((r) => r.id === id);
            return (rec?.partyName?.trim().toLowerCase() ?? "") === activeParty;
          });
          return Array.from(new Set([...currentIds, ...validNewIds]));
        }
      }

      const activeFund = restrictToSameFund ? getActiveFundId(sourceRecords, lockedFundId, currentIds, recordIds) : "";
      const selectableOnly = recordIds.filter((id) => {
        if (disabledIds.has(id)) return false;
        const fundId = activeFund ? sourceRecords.find((record) => record.id === id)?.fundId : undefined;
        return !fundId || fundId === activeFund;
      });
      return Array.from(new Set([...currentIds, ...selectableOnly]));
    });
  }

  async function applySelection() {
    if (selectedIds.length === 0 || copyIsApplying) {
      return;
    }
    setIsApplying(true);
    try {
      await onApply(selectedIds, activeSource);
      closeDialog();
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not copy the selected records. Please try again."));
    } finally {
      setIsApplying(false);
    }
  }

  if (isSourceApplied) {
    return null;
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        disabled={disabled || copyIsApplying || availableSources.length === 0}
        aria-busy={(isLoading && (isMenuOpen || isDialogOpen)) || copyIsApplying}
        onClick={() => {
          setSourceQuery("");
          if (!isMenuOpen) void onOpen?.();
          setIsMenuOpen((current) => !current);
        }}
        className={moduleHeaderActionClassNames.secondary}
        aria-expanded={isMenuOpen}
        aria-haspopup="menu"
      >
        {(isLoading && (isMenuOpen || isDialogOpen)) || copyIsApplying ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        Copy From
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>
      {isMenuOpen ? (
        <div
          role="menu"
          className="absolute right-0 z-[120] mt-2 grid w-72 gap-1 rounded-lg border border-darknavy/10 bg-white p-1.5 text-sm shadow-[0_18px_46px_rgba(33,39,56,0.18)]"
        >
          {enableSourceSearch ? (
            <label className="flex h-10 items-center gap-2 rounded-md border border-darknavy/10 bg-white px-3 focus-within:border-skyblue/45 focus-within:ring-2 focus-within:ring-skyblue/15">
              <Search className="h-4 w-4 shrink-0 text-darknavy/35" aria-hidden="true" />
              <span className="sr-only">Search Copy From modules</span>
              <input
                autoFocus
                value={sourceQuery}
                onChange={(event) => setSourceQuery(event.target.value)}
                placeholder="Search modules"
                className="min-w-0 flex-1 bg-transparent text-sm font-medium text-darknavy outline-none placeholder:text-darknavy/35"
              />
            </label>
          ) : null}
          <div className="max-h-80 overflow-y-auto">
            {filteredSources.length > 0 ? (
              filteredSources.map((source) => (
                <button
                  key={source}
                  type="button"
                  role="menuitem"
                  onClick={() => openSource(source)}
                  className="flex min-h-9 w-full items-center justify-between gap-3 rounded-md px-3 text-left font-semibold text-darknavy transition hover:bg-skyblue/10 hover:text-darknavy"
                >
                  <span className="min-w-0 truncate capitalize">{source}</span>
                </button>
              ))
            ) : (
              <p className="px-3 py-4 text-center text-xs font-medium text-darknavy/50">No modules found.</p>
            )}
          </div>
        </div>
      ) : null}
      <TransactionCopyFromDialog
        columnLabels={sourceDisplay?.[activeSource] ? sourceDisplay[activeSource].columnLabels : columnLabels}
        density={density}
        activePartyDisplayName={activePartyDisplayName}
        activeSource={activeSource}
        disabledIds={disabledIds}
        disabledReasons={disabledReasons}
        filters={filters}
        filteredRecords={filteredRecords}
        isOpen={isDialogOpen}
        isApplying={copyIsApplying}
        isLoading={isLoading}
        lockedPartyName={lockedPartyName}
        pagination={pagination}
        selectionMode={activeSelectionMode}
        showClearSelection={showClearSelection}
        selectedIds={selectedIds}
        displayMode={sourceDisplay?.[activeSource]?.displayMode ?? displayMode}
        targetLabel={targetLabel}
        onApply={applySelection}
        onRefresh={onRefresh ?? (onSourceOpen ? () => onSourceOpen(activeSource) : undefined)}
        onClearSelection={() => setSelectedIds([])}
        onClose={closeDialog}
        onFiltersChange={updateFilters}
        onPaginationChange={setPagination}
        onToggleBatch={toggleBatch}
        onToggleRecord={toggleRecord}
      />
    </div>
  );
}


function filterCopyFromRecords(records: AppCopyFromRecord[], filters: TransactionCopyFromFiltersValue) {
  const normalizedQuery = filters.query.trim().toLowerCase();
  const dateFrom = filters.dateRange.from;
  const dateTo = filters.dateRange.to;
  const amountFrom = parseOptionalCopyFromAmount(filters.amountRange.from) ?? 0;
  const amountTo = parseOptionalCopyFromAmount(filters.amountRange.to) ?? Number.MAX_SAFE_INTEGER;

  return records.filter((record) => {
    const amount = parseCopyFromAmount(record.amount);
    const documentDate = record.documentDate ?? "";
    const matchesQuery =
      !normalizedQuery ||
      [record.sourceNo, record.partyName, record.documentDate, record.amount, record.unliquidatedBalance, record.status, record.remarks]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    const matchesDateFrom = !dateFrom || documentDate >= dateFrom;
    const matchesDateTo = !dateTo || documentDate <= dateTo;
    const matchesAmountFrom = amount >= amountFrom;
    const matchesAmountTo = amount <= amountTo;

    return matchesQuery && matchesDateFrom && matchesDateTo && matchesAmountFrom && matchesAmountTo;
  });
}

function parseOptionalCopyFromAmount(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return null;
  }

  return parseCopyFromAmount(trimmedValue);
}

function parseCopyFromAmount(value: number | string | undefined) {
  return parseMoneyNumberInput(value);
}

function getActiveFundId(records: AppCopyFromRecord[], lockedFundId: string | undefined, currentIds: string[], candidateIds: string[] = []) {
  if (lockedFundId) return lockedFundId;
  const first = records.find((record) => currentIds.includes(record.id) && record.fundId)
    ?? records.find((record) => candidateIds.includes(record.id) && !record.disabled && record.fundId);
  return first?.fundId ?? "";
}
