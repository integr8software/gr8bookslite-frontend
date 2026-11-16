"use client";

import { useEmployeeCashAdvanceLimitsTable } from "@gr8books/frontend/products/books/hooks/system-administration/module-settings/useEmployeeCashAdvanceLimitsTable";
import { EmployeeCashAdvanceLimitTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { EmployeeCashAdvanceLimitTableRow } from "@gr8books/frontend/products/books/ui/system-administration/module-settings/EmployeeCashAdvanceLimitTableRow";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export function EmployeeCashAdvanceLimitsTable({
  employees,
  onSave,
}: {
  employees: EmployeeCashAdvanceLimit[];
  onSave: (employee: EmployeeCashAdvanceLimit, limit: number | null) => Promise<boolean>;
}) {
  const page = useEmployeeCashAdvanceLimitsTable(employees, onSave);
  return (
    <ModuleTable
      table={page.table}
      density="compact"
      variant="embedded"
      useColumnSizing
      minWidthClassName="min-w-[44rem]"
      maxHeightClassName="max-h-96"
      paginationStorageKey={EmployeeCashAdvanceLimitTablePaginationStorageKey}
      emptyTitle="No employees found"
      emptyDescription="Employees maintained in Party Management appear here with their Cash Advance limits."
      toolbar={
        <ModuleTableToolbar className="!grid-cols-[minmax(0,1fr)_3rem] !gap-2 !p-3 sm:!gap-2 sm:!p-3">
          <ModuleTableSearch
            label="Search employees"
            placeholder="Search employee name or code"
            value={page.query}
            onChange={page.setQuery}
          />
          <ModuleTableColumnVisibilityButton table={page.table} />
        </ModuleTableToolbar>
      }
      renderRow={(row) => (
        <EmployeeCashAdvanceLimitTableRow
          key={row.id}
          row={row}
          value={page.getValue(row.original)}
          isDirty={page.isDirty(row.original)}
          isSaving={Boolean(page.saving[row.original.id])}
          onValueChange={(value) => page.setValue(row.original.id, value)}
          onSave={() => void page.save(row.original)}
        />
      )}
    />
  );
}
