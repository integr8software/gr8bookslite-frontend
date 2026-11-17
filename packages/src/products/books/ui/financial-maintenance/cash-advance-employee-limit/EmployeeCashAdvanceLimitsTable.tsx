"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useEmployeeCashAdvanceLimitsTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-employee-limit/useEmployeeCashAdvanceLimitsTable";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { EmployeeCashAdvanceLimitTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitConstants";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { EmployeeCashAdvanceLimitTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/EmployeeCashAdvanceLimitTableRow";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableSyncStatus } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableSyncStatus";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableSearch,
  ModuleTableResetButton,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function EmployeeCashAdvanceLimitsTable({
  employees,
  canEdit,
  isRefreshing,
  lastFetchedAt,
  onRefresh,
  onSave,
}: {
  employees: EmployeeCashAdvanceLimit[];
  canEdit: boolean;
  isRefreshing: boolean;
  lastFetchedAt: number | null;
  onRefresh: () => void;
  onSave: (employee: EmployeeCashAdvanceLimit, limit: number | null) => Promise<boolean>;
}) {
  const page = useEmployeeCashAdvanceLimitsTable(employees, onSave);
  const partyStore = usePartyManagementStore();
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  return (
    <>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-semibold">Employee Cash Advance Limits</h3>
            <ModuleTableSyncStatus inline isSyncing={isRefreshing} lastSyncedAt={lastFetchedAt} showDate timestampLabel="Last fetched" />
          </div>
          <p className="mt-1 text-sm text-darknavy/60">
            Manage each employee’s Cash Advance limit. Save each edited row to apply it company-wide.
          </p>
        </div>
        <button
          type="button"
          className={`${moduleHeaderActionClassNames.primary} disabled:cursor-not-allowed disabled:opacity-50`}
          title={!canEdit ? "Requires Module Settings update permission" : !partyStore.isLoading && !partyStore.permissions.canCreate ? "Requires Party Management create permission" : undefined}
          disabled={!canEdit || partyStore.isLoading || !partyStore.permissions.canCreate}
          onClick={() => setIsAddEmployeeOpen(true)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Employee
        </button>
      </div>
      <ModuleTable
        table={page.table}
        columnWidths={
          page.table.getColumn("code")?.getIsVisible()
            ? { code: "14%", name: "36%", limit: "22%", actions: "28%" }
            : { name: "50%", limit: "22%", actions: "28%" }
        }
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
            <div className="grid min-w-0 grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[44rem]:grid-cols-[minmax(14rem,1fr)_minmax(10rem,0.8fr)_auto]">
              <div className="@min-[28rem]:col-span-2 @min-[44rem]:col-span-1">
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
              <div className="grid w-full grid-cols-2 gap-2 @min-[28rem]:w-[7rem] @min-[28rem]:self-end">
                <ModuleTableColumnVisibilityButton table={page.table} />
                <ModuleTableResetButton className="px-2" disabled={isRefreshing} isRefreshing={isRefreshing} onClick={onRefresh}>
                  <span className="sr-only">Refresh</span>
                </ModuleTableResetButton>
              </div>
            </div>
          </ModuleTableToolbar>
        }
        renderRow={(row) => (
          <EmployeeCashAdvanceLimitTableRow
            key={row.id}
            row={row}
            canEdit={canEdit}
            value={page.getValue(row.original)}
            isDirty={page.isDirty(row.original)}
            isSaving={Boolean(page.saving[row.original.id])}
            onValueChange={(value) => page.setValue(row.original.id, value)}
            onDiscard={() => page.discard(row.original)}
            onSave={() => void page.save(row.original)}
          />
        )}
      />
      {isAddEmployeeOpen && (
        <PartyManagementDrawer
          isOpen
          isPending={partyStore.isMutating}
          records={partyStore.records}
          suggestedPartyType="Employee"
          title="Add Employee"
          description="Create an employee Party record, then set their Cash Advance limit here."
          onAddRecord={partyStore.addRecord}
          onClose={() => setIsAddEmployeeOpen(false)}
          onCreateParty={onRefresh}
        />
      )}
    </>
  );
}
