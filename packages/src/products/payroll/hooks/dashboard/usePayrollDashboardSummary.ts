"use client";

import { useEffect, useState } from "react";
import { CompanyInformationSavedEvent } from "@gr8books/frontend/products/payroll/constants/company-setup/company-information/CompanyInformationConstants";
import { getCompanyInformationCompletion, readCompanyInformation } from "@gr8books/frontend/products/payroll/data/company-setup/company-information/CompanyInformationData";
import { getPayrollSetupCompletion, readPayrollSetup } from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollSetupData";

type PayrollDashboardSummary = {
  companyCompletion: number;
  setupCompletion: number;
  branchCount: number;
  payrollGroupCount: number;
};

export function usePayrollDashboardSummary() {
  const [summary, setSummary] = useState<PayrollDashboardSummary | null>(null);

  useEffect(() => {
    function refresh() {
      const company = readCompanyInformation();
      const setup = readPayrollSetup();
      setSummary({
        companyCompletion: getCompanyInformationCompletion(company),
        setupCompletion: getPayrollSetupCompletion(setup),
        branchCount: setup.branches.length,
        payrollGroupCount: setup.payrollGroups.length,
      });
    }

    refresh();
    window.addEventListener(CompanyInformationSavedEvent, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CompanyInformationSavedEvent, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return summary;
}
