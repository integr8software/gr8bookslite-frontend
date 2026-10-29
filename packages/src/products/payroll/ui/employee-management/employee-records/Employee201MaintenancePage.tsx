"use client";

import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { Employee201MasterFields, Employee201Sections, Employee201Tabs } from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201FileConstants";
import { PayrollEmployeeListHref, getPayrollEmployeeViewHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { useEmployee201Maintenance } from "@gr8books/frontend/products/payroll/hooks/employee-management/employee-records/useEmployee201Maintenance";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { Employee201MaintenanceFields } from "./Employee201MaintenanceFields";
import { Employee201MaintenanceSection } from "./Employee201MaintenanceSection";

const PrimaryIdentityKeys = new Set(["employeeId", "lastName", "firstName", "middleName", "suffix", "nickname", "gender", "birthDate", "civilStatus"]);
const FileKeys = new Set(["picture", "signature"]);

export function Employee201MaintenancePage({ id }: { id?: string }) {
  const page = useEmployee201Maintenance(id);
  const isNew = !id;
  const backHref = page.file && !isNew ? getPayrollEmployeeViewHref(page.file.id) : PayrollEmployeeListHref;

  return (
    <div className="mx-auto grid w-full max-w-[94rem] gap-5 py-5 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={isNew ? "Add Employee" : "Edit Employee"}
        description={isNew ? "Start a mock employee 201 file, then add the records that apply." : "Maintain employee details and add new dated records without replacing history."}
        actions={
          <>
            <Link href={backHref} className={moduleHeaderActionClassNames.secondary}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back</Link>
            <button type="button" onClick={page.save} disabled={!page.file}
              className={`${moduleHeaderActionClassNames.primary} disabled:cursor-not-allowed disabled:opacity-45`}>
              <Save className="h-4 w-4" aria-hidden="true" />Save mock file
            </button>
          </>
        }
      />
      <div role="note" className="rounded-lg border border-skyblue/25 bg-skyblue/5 px-4 py-3 text-sm text-darknavy/70">
        Frontend preview only. Enter fictitious information. Changes stay in this browser session; files are represented by mock filenames only.
      </div>
      {!page.isLoaded ? <p className="text-sm text-darknavy/55">Loading employee file...</p> : null}
      {page.isLoaded && !page.file ? (
        <div className="rounded-lg border border-darknavy/10 bg-white p-5 text-sm text-darknavy/65">
          Employee file not found. <Link href={PayrollEmployeeListHref} className="font-semibold text-darknavy underline">Return to employee files</Link>.
        </div>
      ) : null}
      {page.file ? (
        <>
          <ModuleTabs activeTab={page.tab} ariaLabel="Employee maintenance sections" tabs={Employee201Tabs} onTabChange={page.setTab} />
          {page.tab === "profile" ? (
            <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-sm font-bold text-darknavy">Personal identity</h2>
              <p className="mb-5 mt-1 text-sm text-darknavy/55">Employee ID and legal name are required. Other details can be completed later.</p>
              <Employee201MaintenanceFields sectionId="master"
                fields={Employee201MasterFields.filter((field) => PrimaryIdentityKeys.has(field.key))}
                values={page.file.master.values}
                setup={page.setup}
                errors={page.errors} onChange={page.updateMaster} />
              <div className="mt-5 border-t border-darknavy/10 pt-5">
                <h3 className="text-sm font-bold text-darknavy">Photo &amp; signature</h3>
                <p className="mb-4 mt-1 text-sm text-darknavy/55">Optional. Select an employee picture and signature file to show their names in the 201 file preview.</p>
                <Employee201MaintenanceFields sectionId="master"
                  fields={Employee201MasterFields.filter((field) => FileKeys.has(field.key))}
                  values={page.file.master.values} setup={page.setup} onChange={page.updateMaster} />
              </div>
              <details className="mt-5 rounded-lg border border-darknavy/10 bg-offwhite/35">
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-darknavy hover:bg-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35">
                  Additional personal details
                </summary>
                <div className="border-t border-darknavy/10 p-4">
                  <Employee201MaintenanceFields sectionId="master"
                    fields={Employee201MasterFields.filter((field) => !PrimaryIdentityKeys.has(field.key) && !FileKeys.has(field.key))}
                    values={page.file.master.values} setup={page.setup} onChange={page.updateMaster} />
                </div>
              </details>
            </section>
          ) : null}
          {Employee201Sections.filter((section) => section.tab === page.tab && section.id !== "audit").map((section) => (
            <Employee201MaintenanceSection key={section.id} file={page.file!} section={section} setup={page.setup}
              onAdd={page.addRecord} onCorrect={page.correctRecord} />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
            <p role="status" className="text-sm text-darknavy/60">{page.notice || "Save to keep this mock file for the current browser session."}</p>
            <button type="button" onClick={page.save} className={moduleHeaderActionClassNames.primary}>Save mock file</button>
          </div>
        </>
      ) : null}
    </div>
  );
}
