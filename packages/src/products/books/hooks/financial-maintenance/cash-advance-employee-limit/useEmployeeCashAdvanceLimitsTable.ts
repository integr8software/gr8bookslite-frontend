"use client";

import { useMemo, useState } from "react";
import { type ColumnDef, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { EmployeeCashAdvanceLimitTableColumns } from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitConstants";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { EmptyAmountRange, type AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

/**
 * `selectHeader` renders the select-all checkbox in the selection column header (the UI owns the JSX).
 * Without edit access the selection column is dropped, since checked rows only feed "Set Limit".
 */
export function useEmployeeCashAdvanceLimitsTable(
  employees: EmployeeCashAdvanceLimit[],
  canEdit: boolean,
  selectHeader?: ColumnDef<EmployeeCashAdvanceLimit>["header"],
) {
  const columns = useMemo<ColumnDef<EmployeeCashAdvanceLimit>[]>(
    () =>
      canEdit
        ? EmployeeCashAdvanceLimitTableColumns.map((column) =>
            column.id === "select" && selectHeader ? ({ ...column, header: selectHeader } as ColumnDef<EmployeeCashAdvanceLimit>) : column,
          )
        : EmployeeCashAdvanceLimitTableColumns.filter((column) => column.id !== "select"),
    [canEdit, selectHeader],
  );
  const [query, setQuery] = useState("");
  const [amountRange, setAmountRange] = useState<AmountRangeValue>(EmptyAmountRange);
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
    columns,
    initialState: { sorting: [{ id: "name", desc: false }], columnVisibility: { code: false } },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  return {
    table,
    query,
    setQuery,
    amountRange,
    setAmountRange,
  };
}
