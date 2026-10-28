import {
  CompanyCompletionFields,
  CompanyInformationSavedEvent,
  CompanyInformationStorageKey,
} from "@gr8books/frontend/products/payroll/constants/company-setup/company-information/CompanyInformationConstants";
import type { CompanyInformationValues } from "@gr8books/frontend/products/payroll/types/company-setup/company-information/CompanyInformationTypes";
import { CompanyInformationStorageSchema } from "@gr8books/frontend/products/payroll/validations/company-setup/company-information/CompanyInformationValidation";

export const DefaultCompanyInformation: CompanyInformationValues = {
  companyCode: "PAY-DEMO",
  companyStatus: "Active",
  registeredName: "Payroll Demo Company",
  tradeName: "",
  companyType: "",
  employerSector: "",
  vatRegistrationStatus: "",
  industry: "",
  registrationNumber: "",
  authorizedRepresentative: "",
  payrollAccountStatus: "Active",
  logoDataUrl: "",
  tin: "",
  birBranchCode: "",
  birRegisteredName: "",
  revenueDistrictOffice: "",
  taxClassification: "",
  sssEmployerNumber: "",
  philhealthEmployerNumber: "",
  pagibigEmployerId: "",
  country: "Philippines",
  region: "",
  province: "",
  city: "",
  barangay: "",
  zip: "",
  street: "",
  houseUnit: "",
  houseLotBlock: "",
  subdivision: "",
  sameMailingAddress: true,
  mailingAddress: "",
  mailingZip: "",
  mainTelephone: "",
  fax: "",
  mobile: "",
  officialEmail: "",
  payrollEmail: "",
  hrEmail: "",
  website: "",
  foreignCountry: "",
  foreignAddress: "",
  contactPerson: "",
  contactPosition: "",
  contactEmail: "",
  contactMobile: "",
  approvalStatus: "Draft",
};

export function getCompanyInformationCompletion(values: CompanyInformationValues) {
  const completed = CompanyCompletionFields.filter((key) => values[key].trim()).length;
  return Math.round((completed / CompanyCompletionFields.length) * 100);
}

export function getRegisteredAddressPreview(values: CompanyInformationValues) {
  return [
    values.houseLotBlock,
    values.houseUnit,
    values.street,
    values.subdivision,
    values.barangay,
    values.city,
    values.province,
    values.region,
    values.zip,
    values.country,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

export function readCompanyInformation(): CompanyInformationValues {
  try {
    const stored = window.localStorage.getItem(CompanyInformationStorageKey);
    if (!stored) return { ...DefaultCompanyInformation };
    const parsed = CompanyInformationStorageSchema.safeParse({ ...DefaultCompanyInformation, ...JSON.parse(stored) });
    if (!parsed.success) return { ...DefaultCompanyInformation };
    return {
      ...parsed.data,
      companyCode: parsed.data.companyCode.trim() || DefaultCompanyInformation.companyCode,
      payrollAccountStatus: parsed.data.payrollAccountStatus.trim() || DefaultCompanyInformation.payrollAccountStatus,
      logoDataUrl: /^data:image\/(png|jpeg|webp);base64,/.test(parsed.data.logoDataUrl) ? parsed.data.logoDataUrl : "",
    };
  } catch {
    return { ...DefaultCompanyInformation };
  }
}

export function saveCompanyInformation(values: CompanyInformationValues) {
  try {
    window.localStorage.setItem(CompanyInformationStorageKey, JSON.stringify(values));
    window.dispatchEvent(new Event(CompanyInformationSavedEvent));
    return true;
  } catch {
    return false;
  }
}
