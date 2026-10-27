"use client";

import Image from "next/image";
import Link from "next/link";
import { CompanyInformationTabs } from "@gr8books/frontend/products/payroll/constants/company-setup/company-information/CompanyInformationConstants";
import { PayrollDashboardHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { useCompanyInformationPage } from "@gr8books/frontend/products/payroll/hooks/company-setup/company-information/useCompanyInformationPage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { CompanyInformationFields } from "./CompanyInformationFields";

export function CompanyInformationPage() {
  const page = useCompanyInformationPage();

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-5 py-5">
      <ModuleHeader
        titleAs="h1"
        title="Company Information"
        description="Maintain legal, government, and payroll information used across the workspace."
      />
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-citron/35 px-3 py-1 text-darknavy">{page.values.companyStatus}</span>
        <span className="rounded-full bg-skyblue/15 px-3 py-1 text-darknavy">{page.values.approvalStatus}</span>
        <span className="text-darknavy/50">Mock workspace data · No approval is sent</span>
      </div>
      <ModuleTabs activeTab={page.tab} ariaLabel="Company information sections" tabs={CompanyInformationTabs} onTabChange={page.setTab} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          {page.isLoaded ? (
            <CompanyInformationFields
              tab={page.tab}
              values={page.values}
              errors={page.errors}
              onFieldChange={page.updateField}
              onSameMailingAddressChange={page.updateSameMailingAddress}
              onLogoChange={page.uploadLogo}
            />
          ) : (
            <p className="text-sm text-darknavy/55">Loading local company data...</p>
          )}
        </div>
        <aside className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm lg:sticky lg:top-12">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-offwhite font-semibold text-darknavy/55">
              {page.values.logoDataUrl ? (
                <Image src={page.values.logoDataUrl} alt="" width={48} height={48} unoptimized className="h-full w-full object-cover" />
              ) : (
                "G8"
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{page.values.registeredName || "Company name"}</p>
              <p className="text-xs text-darknavy/50">Mock workspace data</p>
            </div>
          </div>
          <div className="mt-6 flex items-center justify-between text-sm">
            <span className="font-medium">Company setup</span>
            <span className="font-semibold">{page.completion}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-darknavy/10">
            <div className="h-full rounded-full bg-skyblue" style={{ width: `${page.completion}%` }} />
          </div>
          <dl className="mt-5 space-y-3 border-t border-darknavy/10 pt-4 text-sm">
            <SummaryLine label="Mock company code" value={page.values.companyCode || "Not set"} />
            <SummaryLine label="Status" value={page.values.companyStatus} />
            <SummaryLine label="Payroll account status" value={page.values.payrollAccountStatus} />
            <SummaryLine label="Approval" value={page.values.approvalStatus} />
          </dl>
        </aside>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
        <p role="status" className="text-xs text-darknavy/60">
          {page.notice || (page.isDirty ? "Unsaved changes" : "Changes are saved only in this browser.")}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={PayrollDashboardHref} className={moduleHeaderActionClassNames.secondary}>
            Cancel
          </Link>
          <button type="button" disabled={!page.isLoaded} onClick={page.save} className={moduleHeaderActionClassNames.secondary}>
            Save changes
          </button>
          <button
            type="button"
            disabled={!page.isLoaded}
            onClick={page.submitForApproval}
            className={moduleHeaderActionClassNames.primary}
          >
            Mark for Review (mock)
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-darknavy/55">{label}</dt>
      <dd className="truncate font-medium">{value}</dd>
    </div>
  );
}
