"use client";

import { useCallback, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { HeaderContext } from "@tanstack/react-table";
import { useEmployeeCashAdvanceLimitsTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-employee-limit/useEmployeeCashAdvanceLimitsTable";
import type { EmployeeCashAdvanceLimitEditing } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-employee-limit/useEmployeeCashAdvanceLimitEditing";
import { EmployeeCashAdvanceLimitTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitConstants";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { EmployeeCashAdvanceLimitSetLimitDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/EmployeeCashAdvanceLimitSetLimitDialog";
import { EmployeeCashAdvanceLimitTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/EmployeeCashAdvanceLimitTableRow";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableSyncStatus } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableSyncStatus";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableSearch,
  ModuleTableResetButton,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function EmployeeCashAdvanceLimitsTable({
  employees,
  canEdit,
  canEditEmployee,
  showHeading,
  isLoading,
  isRefreshing,
  lastFetchedAt,
  editing,
  onRefresh,
  onApplyLimit,
  onEditEmployee,
}: {
  employees: EmployeeCashAdvanceLimit[];
  canEdit: boolean;
  canEditEmployee: boolean;
  /** Standalone page only; the embedded section header already shows the title and Live status. */
  showHeading: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastFetchedAt: number | null;
  editing: EmployeeCashAdvanceLimitEditing;
  onRefresh: () => void;
  /** Saves one limit for all checked employees; resolves true when the dialog can close. */
  onApplyLimit: (limit: number | null) => Promise<boolean>;
  onEditEmployee: (employee: EmployeeCashAdvanceLimit) => void;
}) {
  const [isSetLimitOpen, setIsSetLimitOpen] = useState(false);
  const { isApplying, selectedIds, setSelection } = editing;
  const selectHeader = useCallback(
    ({ table }: HeaderContext<EmployeeCashAdvanceLimit, unknown>) => {
      // Select-all covers every employee matching the current filters, across pages.
      const shownIds = table.getCoreRowModel().rows.map((row) => row.original.id);
      const shownSelectedCount = shownIds.filter((id) => selectedIds.has(id)).length;
      const isAllSelected = shownIds.length > 0 && shownSelectedCount === shownIds.length;
      return (
        <input
          type="checkbox"
          aria-label="Select all shown employees"
          className="m-0 block h-4 w-4 accent-darknavy"
          checked={isAllSelected}
          ref={(input) => {
            if (input) input.indeterminate = shownSelectedCount > 0 && !isAllSelected;
          }}
          disabled={isApplying || shownIds.length === 0}
          onChange={(event) => setSelection(shownIds, event.target.checked)}
        />
      );
    },
    [isApplying, selectedIds, setSelection],
  );
  const page = useEmployeeCashAdvanceLimitsTable(employees, canEdit, selectHeader);
  const selectedCount = editing.selectedIds.size;

  return (
    <div className="grid min-w-0 gap-3">
      {showHeading && (
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h3 className="font-semibold">Employee Cash Advance Limits</h3>
          <ModuleTableSyncStatus inline isSyncing={isRefreshing} lastSyncedAt={lastFetchedAt} showDate timestampLabel="Last fetched" />
        </div>
      )}
      <ModuleTable
        table={page.table}
        isLoading={isLoading}
        enableColumnReorder={false}
        columnWidths={{ select: "3.25rem", code: "18%", name: "38%", actions: "10.5rem" }}
        rootClassName="employee-cash-advance-limit-table"
        density="compact"
        variant="embedded"
        minWidthClassName="min-w-0"
        maxHeightClassName=""
        scrollContainerClassName="overflow-visible"
        paginationStorageKey={EmployeeCashAdvanceLimitTablePaginationStorageKey}
        emptyTitle="No employees found"
        emptyDescription="Employees maintained in Party Management appear here with their Cash Advance limits."
        toolbar={
          <ModuleTableToolbar className="@container !grid-cols-1 !gap-2 !p-3 sm:!gap-2 sm:!p-3">
            <div className="grid min-w-0 grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[48rem]:grid-cols-[minmax(14rem,1fr)_minmax(10rem,0.8fr)_auto_auto]">
              <div className="@min-[28rem]:col-span-2 @min-[48rem]:col-span-1">
                <ModuleTableSearch
                  label="Search employees"
                  placeholder="Search employee name or code"
                  value={page.query}
                  onChange={page.setQuery}
                />
              </div>
              <AmountRangePicker
                label="Amount Range"
                panelClassName="module-settings-form"
                value={page.amountRange}
                onChange={page.setAmountRange}
              />
              {canEdit && (
                <ModuleTooltip className="@min-[28rem]:self-end" position="top" title="Set one limit for the checked employees">
                  <button
                    type="button"
                    className={`${moduleHeaderActionClassNames.secondary} h-12 w-full whitespace-nowrap`}
                    disabled={selectedCount === 0 || editing.isApplying}
                    onClick={() => setIsSetLimitOpen(true)}
                  >
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    Set Limit{selectedCount > 0 ? ` (${selectedCount})` : ""}
                  </button>
                </ModuleTooltip>
              )}
              <div className="grid w-full grid-cols-2 gap-2 @min-[28rem]:w-[7rem] @min-[28rem]:self-end">
                <ModuleTableColumnVisibilityButton table={page.table} />
                <ModuleTableResetButton
                  className="px-2"
                  disabled={isLoading || isRefreshing || editing.isApplying}
                  isRefreshing={isRefreshing}
                  onClick={onRefresh}
                >
                  <span className="sr-only">Refresh</span>
                </ModuleTableResetButton>
              </div>
            </div>
          </ModuleTableToolbar>
        }
        renderRow={(row) => <EmployeeCashAdvanceLimitTableRow key={row.id} row={row} canEdit={canEdit} canEditEmployee={canEditEmployee} onEditEmployee={onEditEmployee} editing={editing} />}
      />
      {isSetLimitOpen && (
        <EmployeeCashAdvanceLimitSetLimitDialog
          employees={editing.selectedEmployees}
          isPending={editing.isApplying}
          onClose={() => setIsSetLimitOpen(false)}
          onApply={async (limit) => {
            if (await onApplyLimit(limit)) setIsSetLimitOpen(false);
          }}
        />
      )}
    </div>
  );
}
