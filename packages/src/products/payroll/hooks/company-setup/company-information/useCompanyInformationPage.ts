"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PayrollDashboardHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import {
  DefaultCompanyInformation,
  getCompanyInformationCompletion,
  readCompanyInformation,
  saveCompanyInformation,
} from "@gr8books/frontend/products/payroll/data/company-setup/company-information/CompanyInformationData";
import type {
  CompanyInformationErrors,
  CompanyInformationTab,
  CompanyInformationValues,
  CompanyTextField,
} from "@gr8books/frontend/products/payroll/types/company-setup/company-information/CompanyInformationTypes";
import { validateCompanyInformation } from "@gr8books/frontend/products/payroll/validations/company-setup/company-information/CompanyInformationValidation";

export function useCompanyInformationPage() {
  const router = useRouter();
  const [values, setValues] = useState<CompanyInformationValues>(DefaultCompanyInformation);
  const [tab, setTab] = useState<CompanyInformationTab>("general");
  const [errors, setErrors] = useState<CompanyInformationErrors>({});
  const [notice, setNotice] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const completion = getCompanyInformationCompletion(values);

  useEffect(() => {
    setValues(readCompanyInformation());
    setIsLoaded(true);
  }, []);

  function updateField(field: CompanyTextField, value: string) {
    setValues((current) => ({ ...current, [field]: value, approvalStatus: "Draft" }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setIsDirty(true);
    setNotice("");
  }

  function updateSameMailingAddress(checked: boolean) {
    setValues((current) => ({ ...current, sameMailingAddress: checked, approvalStatus: "Draft" }));
    setIsDirty(true);
    setNotice("");
  }

  function uploadLogo(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1_000_000) {
      setNotice("Choose a PNG, JPG, or WebP logo smaller than 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setValues((current) => ({ ...current, logoDataUrl: reader.result as string, approvalStatus: "Draft" }));
      setIsDirty(true);
      setNotice("");
    };
    reader.onerror = () => setNotice("The logo could not be loaded.");
    reader.readAsDataURL(file);
  }

  function save() {
    if (!saveCompanyInformation(values)) {
      setNotice("Could not save in this browser. Check available storage.");
      return;
    }
    setIsDirty(false);
    setNotice(`Saved locally at ${new Date().toLocaleTimeString()}.`);
  }

  function submitForApproval() {
    const nextErrors = validateCompanyInformation(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setTab(
        nextErrors.companyCode ||
          nextErrors.registeredName ||
          nextErrors.companyType ||
          nextErrors.companyTypeOther ||
          nextErrors.employerSector ||
          nextErrors.employerSectorOther ||
          nextErrors.registrationNumber ||
          nextErrors.industry ||
          nextErrors.companyStatus ||
          nextErrors.payrollAccountStatus
          ? "general"
          : nextErrors.tin ||
              nextErrors.revenueDistrictOffice ||
              nextErrors.sssEmployerNumber ||
              nextErrors.philhealthEmployerNumber ||
              nextErrors.pagibigEmployerId
            ? "government"
            : "address",
      );
      setNotice("Complete the required fields before submitting.");
      return;
    }

    const submitted: CompanyInformationValues = { ...values, approvalStatus: "For Approval" };
    if (!saveCompanyInformation(submitted)) {
      setNotice("Could not save in this browser. Check available storage.");
      return;
    }
    setValues(submitted);
    setIsDirty(false);
    router.push(PayrollDashboardHref);
  }

  return {
    values,
    tab,
    errors,
    notice,
    isDirty,
    isLoaded,
    completion,
    setTab,
    updateField,
    updateSameMailingAddress,
    uploadLogo,
    save,
    submitForApproval,
  };
}
