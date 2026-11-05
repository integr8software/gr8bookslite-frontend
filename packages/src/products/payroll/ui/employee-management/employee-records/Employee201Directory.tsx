"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Search, UserRound } from "lucide-react";
import {
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleTableActionLink, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import type { Employee201File } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import { getEffectiveEmployee201Record } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";
import { getPayrollEmployeeEditHref, getPayrollEmployeeViewHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";

type Props = {
  files: Employee201File[];
  selectedId: string;
  search: string;
  asOfDate: string;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
};

export function Employee201Directory({ files, selectedId, search, asOfDate, statusFilter, onStatusFilterChange, onSearchChange }: Props) {
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [lastSyncedAt] = useState(() => Date.now());
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [sorting, setSorting] = useState<SortingState>([]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    for (const f of files) {
      const dept = getEffectiveEmployee201Record(f.records.assignments, asOfDate)?.values.department;
      if (dept) set.add(dept);
    }
    return Array.from(set).sort();
  }, [files, asOfDate]);

  const departmentOptions = useMemo(
    () => [{ value: "ALL", label: "All" }, ...departments.map((d) => ({ value: d, label: d }))],
    [departments],
  );

  const statusOptions = [
    { value: "ALL", label: "All" },
    { value: "Active", label: "Active" },
    { value: "Regular", label: "Regular" },
    { value: "Probationary", label: "Probationary" },
    { value: "Contractual", label: "Contractual" },
    { value: "Separated", label: "Separated" },
  ];

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return files.filter((item) => {
      const identity = item.master.values;
      const assignment = getEffectiveEmployee201Record(item.records.assignments, asOfDate)?.values;

      const matchesSearch =
        !q ||
        `${identity.employeeId} ${identity.legacyEmployeeId ?? ""} ${identity.lastName} ${identity.firstName} ${assignment?.positionTitle ?? ""} ${assignment?.department ?? ""}`
          .toLowerCase()
          .includes(q);

      const empStatus = (assignment?.employeeStatus || "").toLowerCase();
      const empType = (assignment?.employmentStatus || "").toLowerCase();

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "Active" &&
          !empStatus.includes("separated") &&
          !empStatus.includes("resigned") &&
          !empStatus.includes("terminated")) ||
        (statusFilter === "Regular" && (empType.includes("regular") || empStatus.includes("regular"))) ||
        (statusFilter === "Probationary" && (empType.includes("probationary") || empStatus.includes("probationary"))) ||
        (statusFilter === "Contractual" && (empType.includes("contractual") || empType.includes("contract"))) ||
        (statusFilter === "Separated" &&
          (empStatus.includes("separated") || empStatus.includes("resigned") || empStatus.includes("terminated")));

      const matchesDept = departmentFilter === "ALL" || assignment?.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [files, search, asOfDate, statusFilter, departmentFilter]);

  const columns = useMemo<ColumnDef<Employee201File>[]>(
    () => [
      {
        id: "employee",
        header: "Employee",
        accessorFn: (row) => `${row.master.values.lastName}, ${row.master.values.firstName}`,
        meta: { className: "w-[24%] text-left" },
      },
      {
        id: "employeeId",
        header: "Employee ID",
        accessorFn: (row) => row.master.values.employeeId,
        meta: { className: "w-[16%] text-left" },
      },
      {
        id: "department",
        header: "Department",
        accessorFn: (row) => getEffectiveEmployee201Record(row.records.assignments, asOfDate)?.values.department || "",
        meta: { className: "w-[18%] text-left" },
      },
      {
        id: "positionTitle",
        header: "Position Title",
        accessorFn: (row) => getEffectiveEmployee201Record(row.records.assignments, asOfDate)?.values.positionTitle || "",
        meta: { className: "w-[20%] text-left" },
      },
      {
        id: "status",
        header: "Status",
        accessorFn: (row) => {
          const assignment = getEffectiveEmployee201Record(row.records.assignments, asOfDate)?.values;
          const empStatus = (assignment?.employeeStatus || "").toLowerCase();
          return empStatus.includes("separated") || empStatus.includes("resigned") || empStatus.includes("terminated")
            ? "Separated"
            : "Active";
        },
        meta: { className: "w-[10%] text-left" },
      },
      {
        id: "actions",
        header: "Action",
        enableSorting: false,
        meta: { className: "w-[12%] text-center" },
      },
    ],
    [asOfDate],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredFiles,
    columns,
    state: {
      pagination,
      sorting,
    },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  useEffect(() => {
    table.setPageIndex(0);
  }, [search, statusFilter, departmentFilter]);

  function handleReset() {
    onSearchChange("");
    onStatusFilterChange("ALL");
    setDepartmentFilter("ALL");
    table.setPageIndex(0);
  }

  return (
    <ModuleTable
      density="compact"
      enableColumnReorder={false}
      emptyDescription="Try adjusting your search or filters to find employees."
      emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
      emptyTitle="No employees found"
      lastSyncedAt={lastSyncedAt}
      minWidthClassName="min-w-0"
      paginationLabel="employee records"
      paginationStorageKey="payroll-employee-records"
      table={table}
      tableTitle="Employee Records"
      toolbar={
        <ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 md:!grid-cols-[minmax(0,1fr)_auto]">
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(14rem,1.6fr)_minmax(10rem,1fr)_minmax(10rem,1fr)]">
            <ModuleTableSearch
              label="Search employee ID or name"
              value={search}
              onChange={(val) => {
                table.setPageIndex(0);
                onSearchChange(val);
              }}
              placeholder="Search by ID, name, position or department"
            />
            <ModuleTableFilterSelect
              label="Status"
              value={statusFilter}
              options={statusOptions}
              onChange={(val) => {
                table.setPageIndex(0);
                onStatusFilterChange(val);
              }}
            />
            <ModuleTableFilterSelect
              label="Department"
              value={departmentFilter}
              options={departmentOptions}
              onChange={(val) => {
                table.setPageIndex(0);
                setDepartmentFilter(val);
              }}
            />
          </div>
          <div className="flex items-center justify-end gap-2 md:w-[3.25rem]">
            <ModuleTableResetButton className="px-2" onClick={handleReset}>
              <span className="sr-only">Refresh</span>
            </ModuleTableResetButton>
          </div>
        </ModuleTableToolbar>
      }
      renderRow={(row) => {
        const item = row.original;
        const identity = item.master.values;
        const assignment = getEffectiveEmployee201Record(item.records.assignments, asOfDate)?.values;
        const empStatus = (assignment?.employeeStatus || "").toLowerCase();
        const isSeparated = empStatus.includes("separated") || empStatus.includes("resigned") || empStatus.includes("terminated");

        return (
          <tr key={row.id} className="module-table-row border-b border-darknavy/8 last:border-b-0 hover:bg-slate-50/60 transition-colors">
            <td className="px-3 py-3 align-middle text-sm text-darknavy">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-darknavy/60">
                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-darknavy">
                    {identity.lastName}, {identity.firstName}
                    {identity.middleName ? ` ${identity.middleName.charAt(0)}.` : ""}
                  </p>
                  <p className="truncate text-xs text-darknavy/50">{assignment?.positionTitle || "No assignment"}</p>
                </div>
              </div>
            </td>
            <td className="px-3 py-3 align-middle text-sm font-medium text-darknavy/80">{identity.employeeId}</td>
            <td className="px-3 py-3 align-middle text-sm text-darknavy/75">{assignment?.department || "—"}</td>
            <td className="px-3 py-3 align-middle text-sm text-darknavy/75">{assignment?.positionTitle || "—"}</td>
            <td className="px-3 py-3 align-middle text-sm">
              <ModuleStatusBadge status={isSeparated ? "Separated" : "Active"} />
            </td>
            <td className="px-3 py-3 align-middle text-sm text-center">
              <ModuleTableActions className="w-full !justify-center">
                <ModuleTooltip align="end" position="top" title="View 201 File">
                  <ModuleTableActionLink
                    variant="view"
                    href={getPayrollEmployeeViewHref(item.id)}
                    label={`View 201 file for ${identity.firstName} ${identity.lastName}`}
                  />
                </ModuleTooltip>
                <ModuleTooltip align="end" position="top" title="Edit Employee">
                  <ModuleTableActionLink
                    variant="edit"
                    href={getPayrollEmployeeEditHref(item.id)}
                    label={`Edit ${identity.firstName} ${identity.lastName}`}
                  />
                </ModuleTooltip>
              </ModuleTableActions>
            </td>
          </tr>
        );
      }}
    />
  );
}
