"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Users, UserCheck, Briefcase, UserX } from "lucide-react";
import { useMemo, useState } from "react";
import { PayrollEmployeeAddHref, getPayrollEmployeeViewHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { useEmployee201FilePage } from "@gr8books/frontend/products/payroll/hooks/employee-management/employee-records/useEmployee201FilePage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  ModuleStatisticCards,
  type ModuleStatisticCardItem,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { getEffectiveEmployee201Record } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";
import { Employee201Directory } from "./Employee201Directory";

export function Employee201ListPage() {
  const router = useRouter();
  const { files, search, setSearch, asOfDate } = useEmployee201FilePage();
  const [statusFilter, setStatusFilter] = useState("ALL");

  const stats = useMemo(() => {
    let active = 0;
    let regular = 0;
    let probationary = 0;
    let separated = 0;

    for (const f of files) {
      const assignment = getEffectiveEmployee201Record(f.records.assignments, asOfDate)?.values;
      const status = (assignment?.employeeStatus || "").toLowerCase();
      const type = (assignment?.employmentStatus || "").toLowerCase();

      if (status.includes("separated") || status.includes("resigned") || status.includes("terminated")) {
        separated++;
      } else {
        active++;
        if (type.includes("regular") || status.includes("regular")) {
          regular++;
        } else if (type.includes("probationary") || status.includes("probationary")) {
          probationary++;
        }
      }
    }

    return {
      total: files.length,
      active,
      regular,
      probationary,
      separated,
    };
  }, [files, asOfDate]);

  const statisticItems: ModuleStatisticCardItem[] = [
    {
      icon: Users,
      label: "Total Employees",
      value: stats.total,
      tone: "slate",
      isActive: statusFilter === "ALL",
      onClick: () => setStatusFilter("ALL"),
    },
    {
      icon: UserCheck,
      label: "Active",
      value: stats.active,
      tone: "emerald",
      isActive: statusFilter === "Active",
      onClick: () => setStatusFilter("Active"),
    },
    {
      icon: Briefcase,
      label: "Regular",
      value: stats.regular,
      tone: "blue",
      isActive: statusFilter === "Regular",
      onClick: () => setStatusFilter("Regular"),
    },
    {
      icon: UserX,
      label: "Separated / Other",
      value: stats.separated,
      tone: "amber",
      isActive: statusFilter === "Separated",
      onClick: () => setStatusFilter("Separated"),
    },
  ];

  return (
    <div className="mx-auto grid w-full max-w-[94rem] gap-4 py-4 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Employee List"
        description="Find an employee, open the 201 file, or start a new mock employee record."
        actions={
          <Link href={PayrollEmployeeAddHref} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Employee
          </Link>
        }
      />

      <ModuleStatisticCards items={statisticItems} />

      <div role="note" className="rounded-lg border border-amber-200/90 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">
        Frontend preview with fictitious records. New and edited files are saved only for this browser session.
      </div>

      <Employee201Directory
        files={files}
        selectedId=""
        search={search}
        asOfDate={asOfDate}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onSearchChange={setSearch}
        onSelect={(id) => router.push(getPayrollEmployeeViewHref(id))}
      />
    </div>
  );
}
