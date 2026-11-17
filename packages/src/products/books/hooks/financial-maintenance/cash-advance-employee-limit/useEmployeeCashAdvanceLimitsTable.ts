"use client";

import { useMemo, useState } from "react";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { EmployeeCashAdvanceLimitTableColumns } from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitConstants";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { EmptyAmountRange, type AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function useEmployeeCashAdvanceLimitsTable(
  employees: EmployeeCashAdvanceLimit[],
  onSave: (employee: EmployeeCashAdvanceLimit, limit: number | null) => Promise<boolean>,
) {
  const [query, setQuery] = useState("");
  const [amountRange, setAmountRange] = useState<AmountRangeValue>(EmptyAmountRange);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const filteredEmployees = useMemo(() => {
    const search = query.trim().toLowerCase();
    const minimum = amountRange.from ? parseMoneyNumberInput(amountRange.from) : null;
    const maximum = amountRange.to ? parseMoneyNumberInput(amountRange.to) : null;
    return employees.filter((employee) => {
      return (
        `${employee.code ?? ""} ${employee.name}`.toLowerCase().includes(search) &&
        (minimum === null || (employee.limit !== null && employee.limit >= minimum)) &&
        (maximum === null || (employee.limit !== null && employee.limit <= maximum))
      );
    });
  }, [employees, query, amountRange]);
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredEmployees,
    columns: EmployeeCashAdvanceLimitTableColumns,
    initialState: { sorting: [{ id: "name", desc: false }], columnVisibility: { code: false } },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const getValue = (employee: EmployeeCashAdvanceLimit) => drafts[employee.id] ?? formatMoneyNumberDisplayValue(employee.limit);
  const getLimit = (employee: EmployeeCashAdvanceLimit) => (getValue(employee).trim() ? parseMoneyNumberInput(getValue(employee)) : null);
  const isDirty = (employee: EmployeeCashAdvanceLimit) => getLimit(employee) !== employee.limit;

  function discard(employee: EmployeeCashAdvanceLimit) {
    if (saving[employee.id]) return;
    setDrafts((current) => {
      const next = { ...current };
      delete next[employee.id];
      return next;
    });
  }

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
    amountRange,
    setAmountRange,
    getValue,
    isDirty,
    discard,
    saving,
    save,
    setValue: (id: string, value: string) => setDrafts((current) => ({ ...current, [id]: value })),
  };
}
