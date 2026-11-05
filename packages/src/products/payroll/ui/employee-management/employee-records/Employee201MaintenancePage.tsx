"use client";

import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import {
  Employee201MasterFields,
  Employee201Sections,
  Employee201Tabs,
} from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201FileConstants";
import { PayrollEmployeeListHref, getPayrollEmployeeViewHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { useEmployee201Maintenance } from "@gr8books/frontend/products/payroll/hooks/employee-management/employee-records/useEmployee201Maintenance";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { Employee201MaintenanceFields } from "./Employee201MaintenanceFields";
import { Employee201MaintenanceSection } from "./Employee201MaintenanceSection";

const PrimaryIdentityKeys = new Set([
  "employeeId",
  "lastName",
  "firstName",
  "middleName",
  "suffix",
  "nickname",
  "gender",
  "birthDate",
  "civilStatus",
]);
const FileKeys = new Set(["picture", "signature"]);

export function Employee201MaintenancePage({ id }: { id?: string }) {
  const page = useEmployee201Maintenance(id);
  const isNew = !id;
  const backHref = page.file && !isNew ? getPayrollEmployeeViewHref(page.file.id) : PayrollEmployeeListHref;

  return (
    <div className="books-compact-page mx-auto grid w-full max-w-[94rem] gap-4 py-4 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={isNew ? "Add Employee" : "Edit Employee"}
        description={
          isNew
            ? "Start a mock employee 201 file, then add the records that apply."
            : "Maintain employee details and add new dated records without replacing history."
        }
        actions={
          <>
            <Link href={backHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            <ModuleActionButton label="Save mock file" icon={Save} disabled={!page.file} onAction={page.save} />
          </>
        }
      />

      <div role="note" className="rounded-lg border border-amber-200/90 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">
        Frontend preview only. Enter fictitious information. Changes stay in this browser session; files are represented by mock filenames
        only.
      </div>

      {!page.isLoaded ? <p className="text-sm text-darknavy/55">Loading employee file...</p> : null}

      {page.isLoaded && !page.file ? (
        <div className="rounded-lg border border-darknavy/10 bg-white p-5 text-sm text-darknavy/65">
          Employee file not found.{" "}
          <Link href={PayrollEmployeeListHref} className="font-semibold text-darknavy underline">
            Return to employee files
          </Link>
          .
        </div>
      ) : null}

      {page.file ? (
        <>
          <ModuleTabs activeTab={page.tab} ariaLabel="Employee maintenance sections" tabs={Employee201Tabs} onTabChange={page.setTab} />

          {page.tab === "profile" ? (
            <div className="grid gap-4">
              <div className="grid gap-4 xl:grid-cols-2">
                <TransactionSection number={1} title="Personal Identity" collapsible>
                  <Employee201MaintenanceFields
                    sectionId="master"
                    fields={Employee201MasterFields.filter((field) => PrimaryIdentityKeys.has(field.key))}
                    values={page.file.master.values}
                    setup={page.setup}
                    errors={page.errors}
                    onChange={page.updateMaster}
                  />
                </TransactionSection>

                <div className="grid content-start gap-4">
                  <TransactionSection number={2} title="Photo & Signature" collapsible>
                    <Employee201MaintenanceFields
                      sectionId="master"
                      fields={Employee201MasterFields.filter((field) => FileKeys.has(field.key))}
                      values={page.file.master.values}
                      setup={page.setup}
                      onChange={page.updateMaster}
                    />
                  </TransactionSection>

                  <TransactionSection number={3} title="Additional Personal Details" collapsible>
                    <Employee201MaintenanceFields
                      sectionId="master"
                      fields={Employee201MasterFields.filter((field) => !PrimaryIdentityKeys.has(field.key) && !FileKeys.has(field.key))}
                      values={page.file.master.values}
                      setup={page.setup}
                      onChange={page.updateMaster}
                    />
                  </TransactionSection>
                </div>
              </div>

              {Employee201Sections.filter((section) => section.tab === "profile").map((section, index) => (
                <Employee201MaintenanceSection
                  key={section.id}
                  sectionNumber={index + 4}
                  file={page.file!}
                  section={section}
                  setup={page.setup}
                  onAdd={page.addRecord}
                  onCorrect={page.correctRecord}
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-4">
              {Employee201Sections.filter((section) => section.tab === page.tab && section.id !== "audit").map((section, index) => (
                <Employee201MaintenanceSection
                  key={section.id}
                  sectionNumber={index + 1}
                  file={page.file!}
                  section={section}
                  setup={page.setup}
                  onAdd={page.addRecord}
                  onCorrect={page.correctRecord}
                />
              ))}
            </div>
          )}

          <p role="status" className="text-xs text-darknavy/60">
            {page.notice || "Save to keep this mock file for the current browser session."}
          </p>
        </>
      ) : null}
    </div>
  );
}
