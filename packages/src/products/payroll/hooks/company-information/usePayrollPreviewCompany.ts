"use client";

import { useEffect, useState } from "react";
import { CompanyInformationSavedEvent } from "@gr8books/frontend/products/payroll/constants/company-setup/company-information/CompanyInformationConstants";
import { readCompanyInformation } from "@gr8books/frontend/products/payroll/data/company-setup/company-information/CompanyInformationData";
import { getTopbarCompaniesForProduct } from "@gr8books/frontend/platform/data/app-shell/TopbarProductData";

const mockCompany = getTopbarCompaniesForProduct("payroll", [])[0];

export function usePayrollPreviewCompany() {
  const [company, setCompany] = useState(mockCompany);

  useEffect(() => {
    function refresh() {
      const profile = readCompanyInformation();
      setCompany({
        ...mockCompany,
        name: profile.registeredName.trim() || mockCompany.name,
        logoUrl: profile.logoDataUrl || undefined,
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

  return company;
}
