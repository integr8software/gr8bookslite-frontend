"use client";

import { useMemo, useState } from "react";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { EmployeeCashAdvanceLimitTableColumns } from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function useEmployeeCashAdvanceLimitsTable(
  employees: EmployeeCashAdvanceLimit[],
  onSave: (employee: EmployeeCashAdvanceLimit, limit: number | null) => Promise<boolean>,
) {
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const filteredEmployees = useMemo(() => {
    const search = query.trim().toLowerCase();
    return employees.filter((employee) => `${employee.code ?? ""} ${employee.name}`.toLowerCase().includes(search));
  }, [employees, query]);
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredEmployees,
    columns: EmployeeCashAdvanceLimitTableColumns,
    initialState: { sorting: [{ id: "name", desc: false }] },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const getValue = (employee: EmployeeCashAdvanceLimit) => drafts[employee.id] ?? formatMoneyNumberDisplayValue(employee.limit);
  const getLimit = (employee: EmployeeCashAdvanceLimit) => (getValue(employee).trim() ? parseMoneyNumberInput(getValue(employee)) : null);
  const isDirty = (employee: EmployeeCashAdvanceLimit) => getLimit(employee) !== employee.limit;

  async function save(employee: EmployeeCashAdvanceLimit) {
    if (saving[employee.id] || !isDirty(employee)) return;
    setSaving((current) => ({ ...current, [employee.id]: true }));
    try {
      if (await onSave(employee, getLimit(employee))) {
        setDrafts((current) => {
          const next = { ...current };
          delete next[employee.id];
          return next;
        });
      }
    } finally {
      setSaving((current) => ({ ...current, [employee.id]: false }));
    }
  }

  return {
    table,
    query,
    setQuery,
    getValue,
    isDirty,
    saving,
    save,
    setValue: (id: string, value: string) => setDrafts((current) => ({ ...current, [id]: value })),
  };
}
