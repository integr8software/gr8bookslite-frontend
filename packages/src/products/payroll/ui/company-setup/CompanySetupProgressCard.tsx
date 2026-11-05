"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  DefaultCompanyInformation,
  getCompanyInformationCompletion,
  readCompanyInformation,
} from "@gr8books/frontend/products/payroll/data/company-setup/company-information/CompanyInformationData";
import { CompanyInformationSavedEvent } from "@gr8books/frontend/products/payroll/constants/company-setup/company-information/CompanyInformationConstants";
import type { CompanyInformationValues } from "@gr8books/frontend/products/payroll/types/company-setup/company-information/CompanyInformationTypes";

export function CompanySetupProgressCard() {
  const [values, setValues] = useState<CompanyInformationValues>(DefaultCompanyInformation);

  useEffect(() => {
    const refresh = () => setValues(readCompanyInformation());
    refresh();
    window.addEventListener(CompanyInformationSavedEvent, refresh);
    return () => window.removeEventListener(CompanyInformationSavedEvent, refresh);
  }, []);

  const completion = getCompanyInformationCompletion(values);

  return (
    <section
      aria-label="Company setup progress"
      data-transaction-section=""
      className="grid gap-5 rounded-lg border border-slate-200/90 bg-white p-4 shadow-sm md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)] xl:items-center"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-offwhite font-semibold text-darknavy/55">
          {values.logoDataUrl ? (
            <Image src={values.logoDataUrl} alt="" width={48} height={48} unoptimized className="h-full w-full object-cover" />
          ) : (
            "G8"
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{values.registeredName || "Company name"}</p>
          <p className="text-xs text-darknavy/50">Mock workspace data</p>
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Company setup</span>
          <span className="font-semibold">{completion}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Company setup completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion}
          className="mt-2 h-2 overflow-hidden rounded-full bg-darknavy/10"
        >
          <div className="h-full rounded-full bg-skyblue" style={{ width: `${completion}%` }} />
        </div>
      </div>
      <dl className="grid gap-x-5 gap-y-2 border-t border-darknavy/10 pt-4 text-sm md:col-span-2 md:grid-cols-2 xl:col-span-1 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
        <SummaryLine label="Mock Company Code" value={values.companyCode || "Not set"} />
        <SummaryLine label="Status" value={values.companyStatus} />
        <SummaryLine label="Payroll Account Status" value={values.payrollAccountStatus} />
        <SummaryLine label="Approval" value={values.approvalStatus} />
      </dl>
    </section>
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
