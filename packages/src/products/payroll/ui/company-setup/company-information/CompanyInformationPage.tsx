"use client";

import Link from "next/link";
import { ClipboardCheck, Save } from "lucide-react";
import { CompanyInformationTabs } from "@gr8books/frontend/products/payroll/constants/company-setup/company-information/CompanyInformationConstants";
import { PayrollDashboardHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { useCompanyInformationPage } from "@gr8books/frontend/products/payroll/hooks/company-setup/company-information/useCompanyInformationPage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { CompanyInformationFields } from "./CompanyInformationFields";
import { CompanySetupProgressCard } from "../CompanySetupProgressCard";

export function CompanyInformationPage() {
  const page = useCompanyInformationPage();

  return (
    <div className="books-compact-page mx-auto grid w-full max-w-[94rem] gap-5 py-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Company Information"
        description="Maintain legal, government, and payroll information used across the workspace."
        actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
        actions={
          <>
            <Link href={PayrollDashboardHref} className={moduleHeaderActionClassNames.secondary}>
              Cancel
            </Link>
            <ModuleActionButton label="Save changes" icon={Save} variant="secondary" disabled={!page.isLoaded} onAction={page.save} />
            <ModuleActionButton
              label="Mark for Review (mock)"
              icon={ClipboardCheck}
              disabled={!page.isLoaded}
              onAction={page.submitForApproval}
            />
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-citron/35 px-3 py-1 text-darknavy">{page.values.companyStatus}</span>
        <span className="rounded-full bg-skyblue/15 px-3 py-1 text-darknavy">{page.values.approvalStatus}</span>
        <span className="text-darknavy/50">Mock workspace data · No approval is sent</span>
      </div>
      <CompanySetupProgressCard />
      <ModuleTabs activeTab={page.tab} ariaLabel="Company information sections" tabs={CompanyInformationTabs} onTabChange={page.setTab} />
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
      <p role="status" className="text-xs text-darknavy/60">
        {page.notice || (page.isDirty ? "Unsaved changes" : "Changes are saved only in this browser.")}
      </p>
    </div>
  );
}
