"use client";

import { useMemo, useState } from "react";
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ProjectTemplateTableColumns } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import type { ProjectTemplate } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";

export function useProjectTemplateTable(templates: ProjectTemplate[], hasActions: boolean) {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([{ id: "templateName", desc: false }]);
  const columns = useMemo<ColumnDef<ProjectTemplate>[]>(
    () => [
      ...ProjectTemplateTableColumns.map(
        (column): ColumnDef<ProjectTemplate> => ({
          accessorKey: column.key,
          header: column.label,
          sortingFn: column.key === "projectBudget" ? "basic" : "alphanumeric",
          meta: { className: column.className, label: column.label },
        }),
      ),
      ...(hasActions
        ? [{ id: "actions", header: "Action", enableSorting: false, meta: { className: "w-[12%] text-center", label: "Action" } }]
        : []),
    ],
    [hasActions],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: templates,
    columns,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
}
