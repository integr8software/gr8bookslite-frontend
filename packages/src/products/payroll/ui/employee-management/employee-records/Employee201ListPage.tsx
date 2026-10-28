"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { PayrollEmployeeAddHref, getPayrollEmployeeViewHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { useEmployee201FilePage } from "@gr8books/frontend/products/payroll/hooks/employee-management/employee-records/useEmployee201FilePage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { Employee201Directory } from "./Employee201Directory";

export function Employee201ListPage() {
  const router = useRouter();
  const { files, filteredFiles, search, setSearch, asOfDate } = useEmployee201FilePage();

  return (
    <div className="mx-auto grid w-full max-w-[94rem] gap-5 py-5 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Employee List"
        description="Find an employee, open the 201 file, or start a new mock employee record."
        actions={
          <Link href={PayrollEmployeeAddHref} className={moduleHeaderActionClassNames.primary}>
            <Plus className="h-4 w-4" aria-hidden="true" />Add Employee
          </Link>
        }
      />
      <div role="note" className="rounded-lg border border-skyblue/25 bg-skyblue/5 px-4 py-3 text-sm text-darknavy/70">
        Frontend preview with fictitious records. New and edited files are saved only for this browser session.
      </div>
      <Employee201Directory
        files={files}
        filteredFiles={filteredFiles}
        selectedId=""
        search={search}
        asOfDate={asOfDate}
        onSearchChange={setSearch}
        onSelect={(id) => router.push(getPayrollEmployeeViewHref(id))}
      />
    </div>
  );
}
